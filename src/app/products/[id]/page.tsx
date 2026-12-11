import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { getCachedProductDetailById } from "@/lib/relatedProducts";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getCachedProductDetailById(id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient initialProduct={product} />;
}
