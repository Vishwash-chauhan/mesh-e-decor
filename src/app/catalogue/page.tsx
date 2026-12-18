import React, { Suspense } from "react";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { PRODUCTS, ProductItem } from "@/data/products";
import CatalogueClient from "./CatalogueClient";

export const metadata: Metadata = {
  title: "Catalogue | Mesh ‘E’ Decor — Silver-Plated Brassware & Luxury Decor",
  description:
    "Browse the complete Mesh ‘E’ Decor collection of handcrafted silver-plated brassware, home decor, festive items, candle wear, gift boxes, and photo frames.",
  alternates: {
    canonical: "/catalogue",
  },
  openGraph: {
    title: "Catalogue | Mesh ‘E’ Decor",
    description:
      "Browse handcrafted silver-plated brassware, home accents, festive items, and luxury gifts.",
    url: "/catalogue",
    type: "website",
  },
};

async function fetchLiveCatalogueProducts(): Promise<ProductItem[]> {
  try {
    const dbProducts = await prisma.product.findMany({
      where: { visible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        code: true,
        price: true,
        numericPrice: true,
        category: true,
        categories: true,
        image: true,
        inStock: true,
        featured: true,
        sortOrder: true,
      },
    });

    if (!dbProducts || dbProducts.length === 0) {
      return PRODUCTS;
    }

    return dbProducts.map((p, index) => {
      let categoriesList: string[] = [];
      try {
        categoriesList = JSON.parse(p.categories || "[]");
      } catch {
        categoriesList = [p.category];
      }

      const resolvedCoverImage = p.image.startsWith("data:")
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
        inStock: p.inStock ?? true,
        featured: Boolean(p.featured),
        sortOrder: typeof p.sortOrder === "number" ? p.sortOrder : index,
      };
    });
  } catch {
    return PRODUCTS;
  }
}

const getLiveProducts = unstable_cache(
  fetchLiveCatalogueProducts,
  ["catalogue-products-v1"],
  { tags: ["products"], revalidate: 300 }
);

export default async function CataloguePage() {
  const initialProducts = await getLiveProducts();

  return (
    <Suspense fallback={<div className="min-h-screen bg-alabaster" />}>
      <CatalogueClient initialProducts={initialProducts} />
    </Suspense>
  );
}
