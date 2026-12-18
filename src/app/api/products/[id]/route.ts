import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getProductDetailById,
  parseRelatedRefs,
  syncBidirectionalRelatedProducts,
} from "@/lib/relatedProducts";

const MAX_FEATURED = 6;

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const product = await getProductDetailById(id);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Failed to find product:", error);
    return NextResponse.json(
      { error: "Failed to find product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated(req);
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
      inStock,
      visible,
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

    const previousRelatedRefs = parseRelatedRefs(existing.relatedProducts);
    const currentSelfUpper = (newCode || existing.code).toUpperCase();
    const nextRelatedRefs =
      relatedProducts !== undefined
        ? Array.isArray(relatedProducts)
          ? Array.from(
              new Set(
                relatedProducts
                  .map((ref) => String(ref).trim())
                  .filter(
                    (ref) =>
                      ref &&
                      ref !== existing.id &&
                      ref.toUpperCase() !== currentSelfUpper
                  )
              )
            )
          : []
        : previousRelatedRefs;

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
          ? { relatedProducts: JSON.stringify(nextRelatedRefs) }
          : {}),
        ...(inStock !== undefined ? { inStock: Boolean(inStock) } : {}),
        ...(visible !== undefined ? { visible: Boolean(visible) } : {}),
        ...(featured !== undefined ? { featured: Boolean(featured) } : {}),
      },
    });

    if (relatedProducts !== undefined) {
      await syncBidirectionalRelatedProducts({
        currentId: existing.id,
        currentCode: newCode || existing.code,
        previousRefs: previousRelatedRefs,
        nextRefs: nextRelatedRefs,
      });
    }

    revalidateTag("products", { expire: 0 });

    return NextResponse.json({ success: true, product: updated });
  } catch (error: unknown) {
    console.error("Failed to update product:", error);
    const prismaCode =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: unknown }).code
        : undefined;
    if (prismaCode === "P2002") {
      return NextResponse.json(
        { error: "A product with this specimen code already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated(req);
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

    revalidateTag("products", { expire: 0 });

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
