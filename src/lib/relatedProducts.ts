import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { PRODUCTS, ProductItem } from "@/data/products";

export interface ProductDetailData extends ProductItem {
  relatedItems?: ProductItem[];
}

export function parseRelatedRefs(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.map((item) => String(item).trim()).filter(Boolean))
    );
  } catch {
    return [];
  }
}

/**
 * Keeps relatedProducts symmetrical across products using immutable product IDs
 * (with backward compatibility for any legacy code references).
 */
export async function syncBidirectionalRelatedProducts({
  currentId,
  currentCode,
  previousRefs,
  nextRefs,
}: {
  currentId: string;
  currentCode: string;
  previousRefs: string[];
  nextRefs: string[];
}) {
  const selfCode = currentCode.trim().toUpperCase();
  const allRefs = Array.from(new Set([...previousRefs, ...nextRefs])).filter(
    (ref) => ref !== currentId && ref.toUpperCase() !== selfCode
  );

  if (allRefs.length === 0) return;

  const upperRefs = Array.from(new Set(allRefs.map((r) => r.toUpperCase())));
  const targets = await prisma.product.findMany({
    where: {
      OR: [{ id: { in: allRefs } }, { code: { in: upperRefs } }],
    },
    select: { id: true, code: true, relatedProducts: true },
  });

  const nextRefSet = new Set(nextRefs);
  const nextRefUpperSet = new Set(nextRefs.map((r) => r.toUpperCase()));

  const nextTargetIds = targets
    .filter(
      (t) =>
        t.id !== currentId &&
        (nextRefSet.has(t.id) || nextRefUpperSet.has(t.code.toUpperCase()))
    )
    .map((t) => t.id);

  const nextTargetIdSet = new Set(nextTargetIds);

  await Promise.all(
    targets.map(async (target) => {
      if (target.id === currentId) return;

      const existingRefs = parseRelatedRefs(target.relatedProducts);
      let updatedRefs = existingRefs.filter(
        (ref) => ref !== currentId && ref.toUpperCase() !== selfCode
      );

      if (nextTargetIdSet.has(target.id)) {
        const groupSiblings = nextTargetIds.filter((id) => id !== target.id);
        updatedRefs = Array.from(
          new Set([...updatedRefs, currentId, ...groupSiblings])
        );
      }

      if (
        updatedRefs.length !== existingRefs.length ||
        updatedRefs.some((ref, idx) => ref !== existingRefs[idx])
      ) {
        await prisma.product.update({
          where: { id: target.id },
          data: { relatedProducts: JSON.stringify(updatedRefs) },
        });
      }
    })
  );
}

/**
 * Fetches a single product by id or code with bidirectional + sibling variants resolved.
 * Supports both immutable product IDs and legacy product codes.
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

    const relatedRefs = parseRelatedRefs(product.relatedProducts);
    const upperRefs = Array.from(new Set(relatedRefs.map((r) => r.toUpperCase())));
    const selfId = product.id;
    const selfCode = product.code.toUpperCase();

    const matched = await prisma.product.findMany({
      where: {
        OR: [
          ...(relatedRefs.length > 0
            ? [{ id: { in: relatedRefs } }, { code: { in: upperRefs } }]
            : []),
          { relatedProducts: { contains: `"${selfId}"` } },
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
        inStock: true,
        visible: true,
        relatedProducts: true,
      },
    });

    const relatedRefSet = new Set(relatedRefs);
    const relatedUpperSet = new Set(upperRefs);

    const exactReverseMatches = matched.filter((item) => {
      if (item.id === selfId) return false;
      if (
        relatedRefSet.has(item.id) ||
        relatedUpperSet.has(item.code.toUpperCase())
      ) {
        return true;
      }
      return parseRelatedRefs(item.relatedProducts).some(
        (ref) => ref === selfId || ref.toUpperCase() === selfCode
      );
    });

    const siblingRefs = exactReverseMatches.flatMap((item) =>
      parseRelatedRefs(item.relatedProducts)
    );

    const allOrderedRefs = Array.from(
      new Set([
        ...relatedRefs,
        ...exactReverseMatches.map((item) => item.id),
        ...siblingRefs,
      ])
    ).filter((ref) => ref !== selfId && ref.toUpperCase() !== selfCode);

    const knownById = new Map(exactReverseMatches.map((item) => [item.id, item]));
    const knownByCode = new Map(
      exactReverseMatches.map((item) => [item.code.toUpperCase(), item])
    );

    const missingRefs = allOrderedRefs.filter(
      (ref) => !knownById.has(ref) && !knownByCode.has(ref.toUpperCase())
    );

    const extraSiblings =
      missingRefs.length > 0
        ? await prisma.product.findMany({
            where: {
              OR: [
                { id: { in: missingRefs } },
                { code: { in: missingRefs.map((r) => r.toUpperCase()) } },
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
              inStock: true,
              visible: true,
              relatedProducts: true,
            },
          })
        : [];

    const allMatched = [...exactReverseMatches, ...extraSiblings];
    const byId = new Map(allMatched.map((item) => [item.id, item]));
    const byCode = new Map(
      allMatched.map((item) => [item.code.toUpperCase(), item])
    );

    const seenIds = new Set<string>();
    const relatedItems: ProductItem[] = [];
    for (const ref of allOrderedRefs) {
      const found = byId.get(ref) || byCode.get(ref.toUpperCase());
      if (!found || found.id === selfId || seenIds.has(found.id) || found.visible === false) {
        continue;
      }
      seenIds.add(found.id);
      relatedItems.push({
        id: found.id,
        code: found.code,
        price: found.price,
        numericPrice: found.numericPrice,
        category: found.category,
        image: found.image.startsWith("data:")
          ? `/api/products/${encodeURIComponent(found.code)}/image`
          : found.image,
        dimensions: found.dimensions || "",
        inStock: found.inStock ?? true,
      });
    }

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
      relatedProducts: relatedItems.map((item) => item.id),
      relatedItems,
      inStock: product.inStock ?? true,
      visible: product.visible ?? true,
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

const NOT_FOUND_CACHE_BYPASS = "__NOT_FOUND_DO_NOT_CACHE__";

const getUnstableCachedProductDetail = unstable_cache(
  async (rawId: string) => {
    const result = await getProductDetailById(rawId);
    if (!result) {
      // Throw so unstable_cache never caches a 404 or transient DB miss for 5 minutes
      throw new Error(NOT_FOUND_CACHE_BYPASS);
    }
    return result;
  },
  ["product-detail-v2"],
  { tags: ["products"], revalidate: 300 }
);

export const getCachedProductDetailById = cache(async (rawId: string) => {
  const normalizedKey = decodeURIComponent(rawId).trim().toUpperCase();
  try {
    return await getUnstableCachedProductDetail(normalizedKey);
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND_CACHE_BYPASS) {
      return null;
    }
    // On unexpected cache error, fall back to direct uncached lookup
    return getProductDetailById(normalizedKey);
  }
});
