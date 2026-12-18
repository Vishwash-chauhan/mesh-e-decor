"use client";

import React, { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import Collection from "@/components/Collection";
import Reveal from "@/components/Reveal";
import { PRODUCTS, ProductItem, getParentCategory } from "@/data/products";
import { useCart } from "@/context/CartContext";
import type { ProductDetailData } from "@/lib/relatedProducts";

const InquiryModal = dynamic(() => import("@/components/InquiryModal"), {
  ssr: false,
});

interface ProductDetailClientProps {
  initialProduct: ProductDetailData;
}

export default function ProductDetailClient({
  initialProduct,
}: ProductDetailClientProps) {
  const product = initialProduct;

  const { addToCart } = useCart();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(null);

  const allImages = useMemo(() => {
    const list: string[] = [];
    if (product.image) list.push(product.image);
    if (Array.isArray(product.images)) {
      product.images.forEach((img) => {
        if (img && !list.includes(img)) {
          list.push(img);
        }
      });
    }
    return list;
  }, [product]);

  const currentImage = selectedGalleryImage || (allImages[0] ?? (product.image || ""));
  const activeIndex = Math.max(0, allImages.indexOf(currentImage));

  const handlePrevImage = () => {
    if (allImages.length <= 1) return;
    const newIndex = (activeIndex - 1 + allImages.length) % allImages.length;
    setSelectedGalleryImage(allImages[newIndex]);
  };

  const handleNextImage = () => {
    if (allImages.length <= 1) return;
    const newIndex = (activeIndex + 1) % allImages.length;
    setSelectedGalleryImage(allImages[newIndex]);
  };

  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || allImages.length <= 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    }
    setTouchStartX(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (allImages.length <= 1) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowLeft") {
        const newIndex = (activeIndex - 1 + allImages.length) % allImages.length;
        setSelectedGalleryImage(allImages[newIndex]);
      } else if (e.key === "ArrowRight") {
        const newIndex = (activeIndex + 1) % allImages.length;
        setSelectedGalleryImage(allImages[newIndex]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [allImages, activeIndex]);

  const handleOpenConcierge = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleInquirePiece = (p: ProductItem) => {
    setSelectedProduct(p);
    setModalOpen(true);
  };

  const relatedProducts =
    product.relatedItems && product.relatedItems.length > 0
      ? product.relatedItems
      : PRODUCTS.filter(
          (p) => p.category === product.category && p.id !== product.id
        ).slice(0, 3);

  const hasCustomVariants = Boolean(
    product.relatedItems && product.relatedItems.length > 0
  );
  const isOutOfStock = product.inStock === false;
  const isHidden = product.visible === false;

  if (isHidden) {
    const unavailableWhatsappMessage = `Hello Mesh ‘E’ Decor, I came across a link for product ${product.code} which is currently unavailable. Could you please let me know if it or a similar piece is available?`;
    const unavailableWhatsappUrl = `https://wa.me/917042005637?text=${encodeURIComponent(unavailableWhatsappMessage)}`;

    return (
      <div className="min-h-screen flex flex-col bg-alabaster text-espresso font-light">
        <Navbar onOpenConcierge={() => setModalOpen(true)} />
        <main className="w-full flex-grow flex items-center justify-center px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-lg w-full text-center bg-canvas border border-borderdelicate/90 p-8 sm:p-12 shadow-xs">
            <span className="text-[10px] uppercase tracking-[0.3em] text-golddeep font-medium block mb-3">
              Product Unavailable
            </span>
            <h1 className="serif-display text-3xl sm:text-4xl text-espresso font-normal mb-4">
              This Product Is No Longer Available
            </h1>
            <p className="text-[14px] text-subdued font-light leading-relaxed mb-8">
              The piece <span className="text-espresso font-medium">{product.code}</span> is currently unlisted from our public catalogue and unavailable for direct purchase.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <Link
                href="/catalogue"
                className="px-6 py-3.5 bg-espresso text-alabaster hover:bg-[#2A2622] text-[10px] uppercase tracking-[0.22em] font-medium transition-colors text-center"
              >
                Explore Our Catalogue
              </Link>
              <a
                href={unavailableWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 border border-borderdelicate bg-surface hover:border-espresso text-espresso text-[10px] uppercase tracking-[0.22em] font-medium transition-colors text-center"
              >
                Inquire on WhatsApp
              </a>
            </div>
          </div>
        </main>
        <Footer />
        <InquiryModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedProduct(null);
          }}
          product={null}
        />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const handleOrderOnWhatsApp = () => {
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    const message = isOutOfStock
      ? `Hello Mesh ‘E’ Decor, I saw that this product is currently Out of Stock and would like to inquire about availability / pre-order:

• Product: ${product.code}
• Category: ${product.category}

Product Link: ${currentUrl}

Kindly let me know when it will be back in stock. Thank you!`
      : `Hello Mesh ‘E’ Decor, I would like to place an order:

• Product: ${product.code}
• Category: ${product.category}
• Quantity: ${quantity}

Product Link: ${currentUrl}

Kindly confirm availability and share payment / delivery instructions. Thank you!`;

    const whatsappUrl = `https://wa.me/917042005637?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-espresso font-light">
      {/* Main Header */}
      <Navbar onOpenConcierge={() => setModalOpen(true)} />

      {/* Main Product Showcase */}
      <main className="w-full flex-grow">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="w-full bg-canvas py-2.5 sm:py-3.5 px-4 sm:px-6 lg:px-12 border-b border-borderdelicate/80 text-[9px] sm:text-[11px] text-mute uppercase tracking-[0.12em] sm:tracking-[0.2em]"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 sm:gap-2 flex-nowrap whitespace-nowrap overflow-hidden">
            <Link href="/" className="hover:text-espresso transition-colors shrink-0">
              Home
            </Link>
            <span className="text-mute/60 shrink-0">/</span>
            <Link
              href="/catalogue"
              className="hover:text-espresso transition-colors shrink-0"
            >
              Catalogue
            </Link>
            <span className="text-mute/60 shrink-0">/</span>
            <Link
              href={`/catalogue?category=${encodeURIComponent(
                getParentCategory(product.category)
              )}`}
              className="text-subdued hover:text-espresso transition-colors truncate min-w-0"
            >
              {product.category}
            </Link>
            <span className="text-mute/60 shrink-0">/</span>
            <Link
              href={`/products/${product.code}`}
              className="text-espresso font-medium hover:text-golddeep transition-colors shrink-0"
              aria-current="page"
            >
              {product.code}
            </Link>
          </div>
        </nav>

        {/* Product Detail Main Grid */}
        <section className="w-full pt-5 pb-10 sm:pt-8 sm:pb-16 px-4 sm:px-6 lg:px-12 border-b border-borderdelicate/80">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left Column: Product Artwork Display */}
            <div className="lg:col-span-7 flex flex-col gap-4 relative animate-luxury-fade-up">
              <div className="relative mx-auto w-full">
                <div
                  className="absolute -inset-6 pointer-events-none rounded-full blur-3xl opacity-50 z-0"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(213, 184, 144, 0.35) 0%, rgba(250, 247, 242, 0) 75%)",
                  }}
                ></div>

                {/* Main Hairline Frame - 1:1 Square Specimen View */}
                <div
                  className="p-3 sm:p-5 bg-canvas border border-borderdelicate/90 shadow-[0_20px_50px_-20px_rgba(22,20,18,0.12)] relative z-10 group"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="relative aspect-square overflow-hidden bg-espresso select-none">
                    <Image
                      src={currentImage}
                      alt={product.code}
                      fill
                      sizes="(max-width: 1024px) 92vw, 55vw"
                      quality={80}
                      className="object-cover object-center transition-all duration-300"
                      unoptimized={currentImage.startsWith("data:")}
                      priority
                      loading="eager"
                      fetchPriority="high"
                    />
                    {/* Floating Product Badge */}
                    <div className="absolute top-4 left-4 bg-alabaster/95 backdrop-blur-md px-3 py-1.5 border border-borderdelicate/60 text-[9px] uppercase tracking-[0.22em] text-golddeep font-medium shadow-xs z-10">
                      {product.code} • Handcrafted
                    </div>

                    {isOutOfStock && (
                      <div className="absolute top-4 right-4 bg-alabaster/95 backdrop-blur-md px-3 py-1.5 border border-borderdelicate/80 text-[9px] uppercase tracking-[0.22em] text-espresso/85 font-medium shadow-xs z-10">
                        Out of Stock
                      </div>
                    )}

                    {/* Navigation Arrows (Move pics Left & Right) - Only shown if multiple images */}
                    {allImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrevImage}
                          aria-label="Previous image"
                          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-alabaster/90 hover:bg-espresso text-espresso hover:text-alabaster border border-borderdelicate/80 shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 group/prev opacity-90 hover:opacity-100"
                        >
                          <span className="material-symbols-outlined text-[24px] leading-none transition-transform group-hover/prev:-translate-x-0.5">
                            chevron_left
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={handleNextImage}
                          aria-label="Next image"
                          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-alabaster/90 hover:bg-espresso text-espresso hover:text-alabaster border border-borderdelicate/80 shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 group/next opacity-90 hover:opacity-100"
                        >
                          <span className="material-symbols-outlined text-[24px] leading-none transition-transform group-hover/next:translate-x-0.5">
                            chevron_right
                          </span>
                        </button>
                      </>
                    )}

                    {/* Dots / Slide Indicator */}
                    {allImages.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-espresso/60 backdrop-blur-md px-3 py-1.5 rounded-full">
                        {allImages.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedGalleryImage(allImages[idx])}
                            aria-label={`View image ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              idx === activeIndex
                                ? "w-5 bg-alabaster"
                                : "w-1.5 bg-alabaster/50 hover:bg-alabaster/80"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Rest of the Images (Gallery Thumbnails) */}
                  {allImages.length > 1 && (
                    <div className="mt-4 pt-3 border-t border-borderdelicate/60">
                      <span className="block text-[9px] uppercase tracking-[0.22em] text-mute mb-2 font-medium">
                        Additional Angles &amp; Craftsmanship Views ({allImages.length} Photographs)
                      </span>
                      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                        {allImages.map((imgUrl, idx) => {
                          const isCurrent = currentImage === imgUrl;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedGalleryImage(imgUrl)}
                              className={`relative w-16 h-16 aspect-square shrink-0 border-2 transition-all overflow-hidden cursor-pointer ${
                                isCurrent
                                  ? "border-espresso shadow-xs scale-105"
                                  : "border-borderdelicate/80 opacity-70 hover:opacity-100"
                              }`}
                            >
                              <Image
                                src={imgUrl}
                                alt={`${product.code} angle ${idx + 1}`}
                                fill
                                sizes="64px"
                                quality={70}
                                className="object-cover object-center"
                                unoptimized={imgUrl.startsWith("data:")}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Product Specifications & Actions */}
            <div className="lg:col-span-5 flex flex-col items-start animate-luxury-fade-up delay-100">
              {hasCustomVariants && (
                <div className="w-full mb-6 pb-6 border-b border-borderdelicate/80">
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-mute font-medium mb-3">
                    Available Variants
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {relatedProducts.map((variant) => (
                      <Link
                        key={variant.id}
                        href={`/products/${encodeURIComponent(variant.code)}`}
                        className="group flex items-center gap-2.5 p-2 border border-borderdelicate bg-surface hover:border-espresso transition-colors"
                      >
                        <div className="relative w-11 h-11 bg-canvas shrink-0 overflow-hidden border border-borderdelicate/60">
                          <Image
                            src={variant.image}
                            alt={variant.code}
                            fill
                            className="object-cover"
                            unoptimized={variant.image.startsWith("data:")}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-espresso group-hover:text-golddeep truncate">
                            {variant.code}
                          </div>
                          <div className="text-[10px] text-mute truncate">
                            {variant.price}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <span className="text-[10px] uppercase tracking-[0.3em] text-golddeep font-medium block mb-2">
                {product.category}
              </span>
              <h1 className="serif-display text-3xl sm:text-4xl lg:text-5xl text-espresso font-normal tracking-tight mb-3">
                {product.code}
              </h1>

              <div className="serif-display text-2xl sm:text-3xl text-espresso font-normal mb-6 pb-6 border-b border-borderdelicate/80 w-full flex items-center justify-between gap-3">
                <span>{product.price}</span>
                {isOutOfStock ? (
                  <span className="px-3 py-1 bg-canvas border border-borderdelicate text-subdued text-[10px] uppercase tracking-[0.22em] font-sans font-medium">
                    Out of Stock
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.2em] text-mute font-sans font-light">
                    Tax Incl. • Free Shipping
                  </span>
                )}
              </div>

              {product.dimensions && product.dimensions.trim().length > 0 && (
                <div className="w-full mb-8 pb-6 border-b border-borderdelicate/80 flex items-baseline justify-between gap-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-mute font-medium shrink-0">
                    Dimensions
                  </span>
                  <span className="text-[13px] sm:text-[14px] text-espresso font-normal text-right">
                    {product.dimensions}
                  </span>
                </div>
              )}

              {/* Quantity Controller */}
              {!isOutOfStock && (
                <div className="w-full mb-8">
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-mute font-medium mb-2">
                    Select Quantity
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-11 h-11 border border-borderdelicate bg-surface text-espresso font-medium flex items-center justify-center hover:bg-espresso hover:text-alabaster transition-colors cursor-pointer text-base"
                      >
                        -
                      </button>
                      <span className="serif-display text-xl font-medium min-w-[2.5rem] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-11 h-11 border border-borderdelicate bg-surface text-espresso font-medium flex items-center justify-center hover:bg-espresso hover:text-alabaster transition-colors cursor-pointer text-base"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-[11px] text-mute">
                      (Total: ₹
                      {(product.numericPrice * quantity).toLocaleString("en-IN")})
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 w-full mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full py-4 min-h-[50px] text-[11px] uppercase tracking-[0.24em] font-medium transition-all flex items-center justify-center gap-2 shadow-sm ${
                    isOutOfStock
                      ? "bg-borderdelicate/60 text-mute cursor-not-allowed"
                      : added
                      ? "bg-golddeep text-alabaster cursor-pointer"
                      : "bg-espresso text-alabaster hover:bg-[#2A2622] cursor-pointer"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isOutOfStock ? "inventory_2" : added ? "check" : "shopping_bag"}
                  </span>
                  <span>
                    {isOutOfStock
                      ? "Currently Out of Stock"
                      : added
                      ? "Added to Cart ✓"
                      : "Add to Cart"}
                  </span>
                </button>

                <button
                  onClick={handleOrderOnWhatsApp}
                  className="w-full py-3.5 min-h-[48px] bg-[#25D366] hover:bg-[#20bd5a] text-white text-[11px] uppercase tracking-[0.22em] font-medium transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.99]"
                >
                  <svg
                    className="w-4 h-4 fill-current shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c4.54 0 8.24 3.7 8.24 8.24 0 2.2-.86 4.28-2.42 5.84a8.18 8.18 0 0 1-5.82 2.41h-.01c-1.49 0-2.95-.4-4.23-1.16l-.3-.18-3.14.82.84-3.06-.2-.31a8.19 8.19 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.26-1.5-1.41-1.75-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.08 0 1.22.89 2.41 1.02 2.58.13.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.53.59.19 1.14.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29z" />
                  </svg>
                  <span>
                    {isOutOfStock ? "Inquire Availability on WhatsApp" : "Order on WhatsApp"}
                  </span>
                </button>
              </div>

              {/* Product Description */}
              <div className="w-full pt-6 border-t border-borderdelicate/80">
                <span className="block text-[10px] uppercase tracking-[0.2em] text-mute font-medium mb-2">
                  Description
                </span>
                <p className="text-[14px] sm:text-[15px] text-subdued font-light leading-relaxed">
                  {product.description ||
                    "Hand-sculpted virgin brass specimen dipped in multi-tank electrolyte silver plating, engineered to illuminate executive suites and royal banquet halls."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <section className="w-full bg-alabaster py-8 sm:py-12 px-4 sm:px-6 lg:px-12 border-b border-borderdelicate/80">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6 sm:mb-8 text-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-golddeep font-medium block mb-2">
                  {hasCustomVariants ? "Variants & Companion Pieces" : "Curated Repertoire"}
                </span>
                <h3 className="serif-display text-3xl sm:text-4xl text-espresso font-normal">
                  Related Products
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {relatedProducts.map((item, idx) => (
                  <Reveal key={item.id} delayMs={(idx % 3) * 90}>
                    <ProductCard
                      product={item}
                      onInquire={(p) => addToCart(p, 1)}
                    />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Product Catalogue Repertoire */}
        <Collection
          onInquirePiece={handleInquirePiece}
          onOpenConcierge={handleOpenConcierge}
          initialCategory={getParentCategory(product.category)}
          excludeProductId={product.id}
          hideHeader
        />
      </main>

      {/* Footer */}
      <Footer />

      {/* Bespoke Inquiry Dossier Modal */}
      <InquiryModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct || product}
      />
    </div>
  );
}
