import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  parseRelatedCodes,
  syncBidirectionalRelatedProducts,
} from "@/lib/relatedProducts";

const COOKIE_NAME = "admin_auth_token";
const SESSION_VALUE = "authenticated_atelier_curator_session_token";
const MAX_FEATURED = 6;

async function isAuthenticated(req: Request): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME);
  if (token && token.value === SESSION_VALUE) return true;

  const authHeader = req.headers.get("authorization");
  const expectedPasscode = process.env.ADMIN_PASSCODE || "meshedecor2026";
  if (authHeader && authHeader === `Bearer ${expectedPasscode}`) return true;

  return false;
}

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { code: id.toUpperCase() }],
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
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

    // Include sibling variants from reverse-matched products (e.g. if A lists [B, C], B sees both A and C)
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

    const relatedItems = orderedCodes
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

    return NextResponse.json({
      ...product,
      categories: categoriesList,
      images: imagesList,
      relatedProducts: orderedCodes,
      relatedItems,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to find product", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await isAuthenticated(req);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const {
      code,
      price,
      numericPrice,
      category,
      categories,
      image,
      images,
      description,
      dimensions,
      relatedProducts,
      featured,
    } = body;

    // Find the record first by id or code
    const existing = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { code: id.toUpperCase() }],
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check max featured limit if turning featured on
    if (featured === true && !existing.featured) {
      const featuredCount = await prisma.product.count({
        where: {
          featured: true,
          id: { not: existing.id },
        },
      });

      if (featuredCount >= MAX_FEATURED) {
        return NextResponse.json(
          {
            error: `Featured Collection is limited to ${MAX_FEATURED} specimens. Please unstar an existing featured piece first.`,
          },
          { status: 400 }
        );
      }
    }

    const newCode = code ? code.trim().toUpperCase() : undefined;

    const hasPriceUpdate = price !== undefined || numericPrice !== undefined;
    const parsedNumeric = hasPriceUpdate
      ? typeof numericPrice === "number"
        ? numericPrice
        : parseFloat(String(price).replace(/[^0-9.]/g, "")) || 0
      : existing.numericPrice;

    const formattedPrice = hasPriceUpdate
      ? price && String(price).startsWith("₹")
        ? String(price)
        : `₹${parsedNumeric.toLocaleString("en-IN")}`
      : existing.price;

    const categoriesJson =
      categories !== undefined
        ? JSON.stringify(Array.isArray(categories) ? categories : [category || existing.category])
        : category !== undefined
        ? JSON.stringify([category])
        : existing.categories;

    const previousRelatedCodes = parseRelatedCodes(existing.relatedProducts);
    const nextRelatedCodes =
      relatedProducts !== undefined
        ? Array.isArray(relatedProducts)
          ? Array.from(
              new Set(
                relatedProducts
                  .map((c) => String(c).trim().toUpperCase())
                  .filter((c) => c && c !== (newCode || existing.code))
              )
            )
          : []
        : previousRelatedCodes;

    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...(newCode ? { code: newCode } : {}),
        price: formattedPrice,
        numericPrice: parsedNumeric,
        ...(category ? { category: category.trim() } : {}),
        categories: categoriesJson,
        ...(image ? { image } : {}),
        ...(images !== undefined ? { images: JSON.stringify(Array.isArray(images) ? images : []) } : {}),
        description: description ?? existing.description,
        dimensions: dimensions !== undefined ? String(dimensions).trim() : existing.dimensions,
        ...(relatedProducts !== undefined
          ? { relatedProducts: JSON.stringify(nextRelatedCodes) }
          : {}),
        ...(featured !== undefined ? { featured: Boolean(featured) } : {}),
      },
    });

    if (relatedProducts !== undefined || (newCode && newCode !== existing.code)) {
      await syncBidirectionalRelatedProducts({
        currentCode: newCode || existing.code,
        previousCodes: previousRelatedCodes,
        nextCodes: nextRelatedCodes,
        previousSelfCode: existing.code,
      });
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update product", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await isAuthenticated(req);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const existing = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { code: id.toUpperCase() }],
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await prisma.product.delete({
      where: { id: existing.id },
    });

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete product", details: String(error) },
      { status: 500 }
    );
  }
}
