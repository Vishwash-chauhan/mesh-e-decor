import type { Metadata } from "next";
import { headers } from "next/headers";
import { getCachedProductDetailById } from "@/lib/relatedProducts";

interface ProductLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

async function resolveBaseUrl(): Promise<string> {
  const headersList = await headers();
  const host =
    headersList.get("x-forwarded-host") ||
    headersList.get("host") ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

function buildPublicImageUrl(baseUrl: string, code: string, image: string): string {
  if (image.startsWith("/")) {
    return `${baseUrl}${encodeURI(image)}`;
  }
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  return `${baseUrl}/api/products/${encodeURIComponent(code)}/image`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [baseUrl, product] = await Promise.all([
    resolveBaseUrl(),
    getCachedProductDetailById(id),
  ]);

  if (!product) {
    return {
      title: "Specimen Not Found | Mesh ‘E’ Decor",
    };
  }

  if (product.visible === false) {
    return {
      title: "Product Unavailable | Mesh ‘E’ Decor",
      description: "This product is currently unavailable or no longer listed in our catalogue.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${product.code} — ${product.price} | Mesh ‘E’ Decor`;
  const description = `${product.code} • Price: ${product.price} • ${product.category}. ${
    product.description ||
    "Handcrafted luxury brassware and silver-plated decor by Mesh ‘E’ Decor."
  }`;

  const ogImageUrl = buildPublicImageUrl(baseUrl, product.code, product.image);
  const productUrl = `${baseUrl}/products/${encodeURIComponent(product.code)}`;

  return {
    title,
    description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title,
      description,
      url: productUrl,
      siteName: "Mesh ‘E’ Decor",
      images: [
        {
          url: ogImageUrl,
          width: 800,
          height: 800,
          alt: `${product.code} — ${product.price}`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ProductLayout({
  children,
  params,
}: ProductLayoutProps) {
  const { id } = await params;
  const [baseUrl, product] = await Promise.all([
    resolveBaseUrl(),
    getCachedProductDetailById(id),
  ]);

  if (!product || product.visible === false) {
    return <>{children}</>;
  }

  const imageUrl = buildPublicImageUrl(baseUrl, product.code, product.image);
  const productUrl = `${baseUrl}/products/${encodeURIComponent(product.code)}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.code} — ${product.category} | Mesh ‘E’ Decor`,
    sku: product.code,
    mpn: product.code,
    image: [imageUrl],
    description:
      product.description ||
      "Handcrafted luxury brassware and silver-plated decor specimen by Mesh ‘E’ Decor.",
    category: product.category,
    brand: {
      "@type": "Brand",
      name: "Mesh ‘E’ Decor",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: product.numericPrice,
      availability:
        product.inStock === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Mesh ‘E’ Decor",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      {children}
    </>
  );
}
