import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { PRODUCTS, ProductItem } from "@/data/products";

export interface ProductDetailData extends ProductItem {
  relatedItems?: ProductItem[];
}

export function parseRelatedCodes(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((item) => String(item).trim().toUpperCase())
          .filter(Boolean)
      )
    );
  } catch {
    return [];
  }
}

/**
 * Keeps relatedProducts symmetrical across products:
 * if A lists B as a variant/related product, B also lists A.
 */
export async function syncBidirectionalRelatedProducts({
  currentCode,
  previousCodes,
  nextCodes,
  previousSelfCode,
}: {
  currentCode: string;
  previousCodes: string[];
  nextCodes: string[];
  previousSelfCode?: string;
}) {
  const selfCode = currentCode.trim().toUpperCase();
  const oldSelfCode = previousSelfCode ? previousSelfCode.trim().toUpperCase() : selfCode;

  const prevSet = new Set(previousCodes.map((c) => c.trim().toUpperCase()).filter(Boolean));
  const nextSet = new Set(nextCodes.map((c) => c.trim().toUpperCase()).filter(Boolean));

  const addedCodes = Array.from(nextSet).filter((c) => !prevSet.has(c) && c !== selfCode);
  const removedCodes = Array.from(prevSet).filter((c) => !nextSet.has(c) && c !== selfCode);
  const retainedCodes =
    oldSelfCode !== selfCode
      ? Array.from(nextSet).filter((c) => prevSet.has(c) && c !== selfCode)
      : [];

  const affectedCodes = Array.from(
    new Set([...addedCodes, ...removedCodes, ...retainedCodes])
  );

  if (affectedCodes.length === 0) return;

  const targets = await prisma.product.findMany({
    where: { code: { in: affectedCodes } },
    select: { id: true, code: true, relatedProducts: true },
  });

  await Promise.all(
    targets.map(async (target) => {
      const targetUpper = target.code.toUpperCase();
      const targetCodes = parseRelatedCodes(target.relatedProducts);
      let updatedCodes = targetCodes.filter((c) => c !== oldSelfCode && c !== selfCode);

      if (nextSet.has(targetUpper)) {
        const groupSiblings = Array.from(nextSet).filter(
          (c) => c !== targetUpper && c !== selfCode
        );
        updatedCodes = Array.from(
          new Set([...updatedCodes, selfCode, ...groupSiblings])
        );
      }

      if (
        updatedCodes.length !== targetCodes.length ||
        updatedCodes.some((c, idx) => c !== targetCodes[idx])
      ) {
        await prisma.product.update({
          where: { id: target.id },
          data: { relatedProducts: JSON.stringify(updatedCodes) },
        });
      }
    })
  );
}

/**
 * Fetches a single product by id or code with bidirectional + sibling variants resolved.
 * Falls back to static PRODUCTS if the database is unreachable.
 */
export async function getProductDetailById(
  rawId: string
): Promise<ProductDetailData | null> {
  const decodedId = decodeURIComponent(rawId).trim();

  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: decodedId }, { code: decodedId.toUpperCase() }],
      },
    });

    if (!product) {
      const staticMatch = PRODUCTS.find(
        (p) =>
          p.id === decodedId ||
          p.code.toLowerCase() === decodedId.toLowerCase()
      );
      return staticMatch ? { ...staticMatch, relatedItems: [] } : null;
    }

    let categoriesList: string[] = [];
    try {
      categoriesList = JSON.parse(product.categories || "[]");
    } catch {
      categoriesList = [product.category];
    }

    let imagesList: string[] = [];
    try {
      imagesList = JSON.parse(product.images || "[]");
    } catch {
      imagesList = [];
    }

    const relatedCodes = parseRelatedCodes(product.relatedProducts);
    const selfCode = product.code.toUpperCase();

    const matched = await prisma.product.findMany({
      where: {
        OR: [
          ...(relatedCodes.length > 0 ? [{ code: { in: relatedCodes } }] : []),
          { relatedProducts: { contains: `"${selfCode}"` } },
        ],
      },
      select: {
        id: true,
        code: true,
        price: true,
        numericPrice: true,
        category: true,
        image: true,
        dimensions: true,
        relatedProducts: true,
      },
    });

    const exactReverseMatches = matched.filter((item) => {
      if (item.code.toUpperCase() === selfCode) return false;
      if (relatedCodes.includes(item.code.toUpperCase())) return true;
      return parseRelatedCodes(item.relatedProducts).includes(selfCode);
    });

    const siblingCodes = exactReverseMatches.flatMap((item) =>
      parseRelatedCodes(item.relatedProducts)
    );

    const orderedCodes = Array.from(
      new Set([
        ...relatedCodes,
        ...exactReverseMatches.map((item) => item.code.toUpperCase()),
        ...siblingCodes,
      ])
    ).filter((c) => c !== selfCode);

    const missingSiblingCodes = orderedCodes.filter(
      (c) => !exactReverseMatches.some((item) => item.code.toUpperCase() === c)
    );

    const extraSiblings =
      missingSiblingCodes.length > 0
        ? await prisma.product.findMany({
            where: { code: { in: missingSiblingCodes } },
            select: {
              id: true,
              code: true,
              price: true,
              numericPrice: true,
              category: true,
              image: true,
              dimensions: true,
              relatedProducts: true,
            },
          })
        : [];

    const byCode = new Map(
      [...exactReverseMatches, ...extraSiblings].map((item) => [
        item.code.toUpperCase(),
        item,
      ])
    );

    const relatedItems: ProductItem[] = orderedCodes
      .map((c) => byCode.get(c))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => ({
        id: item.id,
        code: item.code,
        price: item.price,
        numericPrice: item.numericPrice,
        category: item.category,
        image: item.image.startsWith("data:")
          ? `/api/products/${encodeURIComponent(item.code)}/image`
          : item.image,
        dimensions: item.dimensions || "",
      }));

    return {
      id: product.id,
      code: product.code,
      price: product.price,
      numericPrice: product.numericPrice,
      category: product.category,
      categories: categoriesList,
      image: product.image.startsWith("data:")
        ? `/api/products/${encodeURIComponent(product.code)}/image`
        : product.image,
      images: imagesList,
      description: product.description || "",
      dimensions: product.dimensions || "",
      relatedProducts: orderedCodes,
      relatedItems,
      featured: Boolean(product.featured),
      sortOrder: product.sortOrder,
    };
  } catch {
    const staticMatch = PRODUCTS.find(
      (p) =>
        p.id === decodedId ||
        p.code.toLowerCase() === decodedId.toLowerCase()
    );
    return staticMatch ? { ...staticMatch, relatedItems: [] } : null;
  }
}

const getUnstableCachedProductDetail = unstable_cache(
  async (rawId: string) => getProductDetailById(rawId),
  ["product-detail-v1"],
  { tags: ["products"], revalidate: 300 }
);

export const getCachedProductDetailById = cache(async (rawId: string) => {
  const normalizedKey = decodeURIComponent(rawId).trim().toUpperCase();
  return getUnstableCachedProductDetail(normalizedKey);
});
