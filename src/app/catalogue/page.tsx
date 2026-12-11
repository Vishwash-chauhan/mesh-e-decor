import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PRODUCTS, ProductItem } from "@/data/products";
import CatalogueClient from "./CatalogueClient";

export const dynamic = "force-dynamic";

async function getLiveProducts(): Promise<ProductItem[]> {
  try {
    const dbProducts = await prisma.product.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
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

      let relatedList: string[] = [];
      try {
        relatedList = JSON.parse(p.relatedProducts || "[]");
      } catch {
        relatedList = [];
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
        description: p.description || "",
        dimensions: p.dimensions || "",
        relatedProducts: relatedList,
        featured: Boolean(p.featured),
        sortOrder: typeof p.sortOrder === "number" ? p.sortOrder : index,
      };
    });
  } catch {
    return PRODUCTS;
  }
}

export default async function CataloguePage() {
  const initialProducts = await getLiveProducts();

  return (
    <Suspense fallback={<div className="min-h-screen bg-alabaster" />}>
      <CatalogueClient initialProducts={initialProducts} />
    </Suspense>
  );
}
