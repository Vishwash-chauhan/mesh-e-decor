import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { PRODUCTS } from "@/data/products";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { syncBidirectionalRelatedProducts } from "@/lib/relatedProducts";

const MAX_FEATURED = 6;

export const dynamic = "force-dynamic";

async function ensureSeeded() {
  const count = await prisma.product.count();
  if (count === 0 && PRODUCTS.length > 0) {
    await prisma.product.createMany({
      data: PRODUCTS.map((p, idx) => ({
        id: p.id,
        code: p.code,
        price: p.price,
        numericPrice: p.numericPrice,
        category: p.category,
        categories: JSON.stringify(p.categories || [p.category]),
        image: p.image,
        images: JSON.stringify(p.images || []),
        description: p.description || "",
        dimensions: p.dimensions || "",
        relatedProducts: JSON.stringify(p.relatedProducts || []),
        inStock: p.inStock ?? true,
        visible: p.visible ?? true,
        featured: Boolean(p.featured),
        sortOrder: typeof p.sortOrder === "number" ? p.sortOrder : idx,
      })),
      skipDuplicates: true,
    });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const isAdmin = searchParams.get("admin") === "1";

    const publicSelect = {
      id: true,
      code: true,
      price: true,
      numericPrice: true,
      category: true,
      categories: true,
      image: true,
      description: true,
      dimensions: true,
      relatedProducts: true,
      inStock: true,
      visible: true,
      featured: true,
      sortOrder: true,
    } as const;

    let dbProducts: Array<{
      id: string;
      code: string;
      price: string;
      numericPrice: number;
      category: string;
      categories: string;
      image: string;
      images?: string;
      description: string | null;
      dimensions: string | null;
      relatedProducts: string;
      inStock: boolean;
      visible: boolean;
      featured: boolean;
      sortOrder: number;
    }> = await prisma.product.findMany({
      ...(isAdmin ? {} : { where: { visible: true } }),
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      ...(isAdmin ? {} : { select: publicSelect }),
    });

    if (dbProducts.length === 0) {
      await ensureSeeded();
      dbProducts = await prisma.product.findMany({
        ...(isAdmin ? {} : { where: { visible: true } }),
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        ...(isAdmin ? {} : { select: publicSelect }),
      });
    }

    if (dbProducts.length === 0) {
      return NextResponse.json(PRODUCTS);
    }

    const formatted = dbProducts.map((p, index) => {
      let categoriesList: string[] = [];
      try {
        categoriesList = JSON.parse(p.categories || "[]");
      } catch {
        categoriesList = [p.category];
      }

      let imagesList: string[] = [];
      if (isAdmin) {
        try {
          imagesList = JSON.parse(p.images || "[]");
        } catch {
          imagesList = [];
        }
      }

      let relatedList: string[] = [];
      try {
        relatedList = JSON.parse(p.relatedProducts || "[]");
      } catch {
        relatedList = [];
      }

      // Serve Base64 DB images via lightweight HTTP image route on storefront to keep JSON tiny
      const resolvedCoverImage =
        !isAdmin && p.image.startsWith("data:")
          ? `/api/products/${encodeURIComponent(p.code)}/image`
          : p.image;

      return {
        id: p.id,
        code: p.code,
        price: p.price,
        numericPrice: p.numericPrice,
        category: p.category,
        categories: categoriesList,
        image: resolvedCoverImage,
        ...(isAdmin ? { images: imagesList } : {}),
        description: p.description || "",
        dimensions: p.dimensions || "",
        relatedProducts: relatedList,
        inStock: p.inStock ?? true,
        visible: p.visible ?? true,
        featured: Boolean(p.featured),
        sortOrder: typeof p.sortOrder === "number" ? p.sortOrder : index,
      };
    });

    return NextResponse.json(formatted, {
      headers: isAdmin
        ? { "Cache-Control": "no-store" }
        : { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("Failed to fetch products from database, falling back to static:", error);
    return NextResponse.json(PRODUCTS);
  }
}

export async function POST(req: Request) {
  try {
    const authed = await isAdminAuthenticated(req);
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await ensureSeeded();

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

    const productCode = code ? String(code).trim().toUpperCase() : "";

    if (!productCode || !category) {
      return NextResponse.json(
        { error: "Product code and category are required" },
        { status: 400 }
      );
    }

    const isFeatured = Boolean(featured);
    if (isFeatured) {
      const featuredCount = await prisma.product.count({
        where: { featured: true },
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

    // Clean numeric price
    const parsedNumeric =
      typeof numericPrice === "number"
        ? numericPrice
        : parseFloat(String(price).replace(/[^0-9.]/g, "")) || 0;

    const formattedPrice =
      price && price.startsWith("₹")
        ? price
        : `₹${parsedNumeric.toLocaleString("en-IN")}`;

    const categoriesArray = Array.isArray(categories)
      ? categories
      : [category];

    const imagesArray = Array.isArray(images) ? images : [];
    const relatedProductsArray = Array.isArray(relatedProducts)
      ? Array.from(
          new Set(
            relatedProducts.map((c) => String(c).trim()).filter(Boolean)
          )
        )
      : [];

    const minOrderAgg = await prisma.product.aggregate({
      _min: { sortOrder: true },
    });
    const nextSortOrder = (minOrderAgg._min.sortOrder ?? 1) - 1;

    const created = await prisma.product.create({
      data: {
        code: productCode,
        price: formattedPrice,
        numericPrice: parsedNumeric,
        category: category.trim(),
        categories: JSON.stringify(categoriesArray),
        image: image || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80",
        images: JSON.stringify(imagesArray),
        description: description || "",
        dimensions: dimensions ? String(dimensions).trim() : "",
        relatedProducts: JSON.stringify(relatedProductsArray),
        inStock: inStock === undefined ? true : Boolean(inStock),
        visible: visible === undefined ? true : Boolean(visible),
        featured: isFeatured,
        sortOrder: nextSortOrder,
      },
    });

    if (relatedProductsArray.length > 0) {
      await syncBidirectionalRelatedProducts({
        currentId: created.id,
        currentCode: created.code,
        previousRefs: [],
        nextRefs: relatedProductsArray,
      });
    }

    revalidateTag("products", { expire: 0 });

    return NextResponse.json({ success: true, product: created }, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating product:", error);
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
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const authed = await isAdminAuthenticated(req);
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json();
    const { items, orderedIds } = body;

    if (Array.isArray(items) && items.length > 0) {
      await prisma.$transaction(
        items.map((item: { id: string; sortOrder: number }) =>
          prisma.product.update({
            where: { id: item.id },
            data: { sortOrder: Number(item.sortOrder) },
          })
        )
      );
      revalidateTag("products", { expire: 0 });
      return NextResponse.json({ success: true });
    }

    if (Array.isArray(orderedIds) && orderedIds.length > 0) {
      await prisma.$transaction(
        orderedIds.map((id: string, idx: number) =>
          prisma.product.update({
            where: { id },
            data: { sortOrder: idx },
          })
        )
      );
      revalidateTag("products", { expire: 0 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Expected items or orderedIds array" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error reordering products:", error);
    return NextResponse.json(
      { error: "Failed to reorder products" },
      { status: 500 }
    );
  }
}
