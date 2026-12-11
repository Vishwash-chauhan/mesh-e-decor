import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { getProductDetailById } from "@/lib/relatedProducts";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductDetailById(id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient initialProduct={product} />;
}
