"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import {
  CATEGORIES,
  ProductItem,
  matchesCategory,
  getParentCategory,
} from "@/data/products";

const InquiryModal = dynamic(() => import("@/components/InquiryModal"), {
  ssr: false,
});

function resolveInitialCategory(categoryParam: string | null): string {
  if (!categoryParam) return "All Collections";
  const parentCat = getParentCategory(categoryParam);
  const matched = CATEGORIES.find(
    (c) => c.toLowerCase() === parentCat.toLowerCase()
  );
  return matched || categoryParam;
}

interface CatalogueClientProps {
  initialProducts: ProductItem[];
}

export default function CatalogueClient({
  initialProducts,
}: CatalogueClientProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );
  const [selectedCategory, setSelectedCategory] = useState(() =>
    resolveInitialCategory(categoryParam)
  );
  const [prevCategoryParam, setPrevCategoryParam] = useState(categoryParam);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "featured" | "low-to-high" | "high-to-low" | "code"
  >("featured");
  const PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  if (categoryParam !== prevCategoryParam) {
    setPrevCategoryParam(categoryParam);
    if (categoryParam) {
      setSelectedCategory(resolveInitialCategory(categoryParam));
      setVisibleCount(PAGE_SIZE);
    }
  }

  const categoryStripRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      if (cat === "All Collections") {
        counts[cat] = initialProducts.length;
      } else {
        counts[cat] = initialProducts.filter((p) =>
          matchesCategory(p, cat)
        ).length;
      }
    });
    return counts;
  }, [initialProducts]);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (cat === "All Collections") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", cat);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const scrollCategoryStrip = (direction: "left" | "right") => {
    if (categoryStripRef.current) {
      const offset = direction === "left" ? -220 : 220;
      categoryStripRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => prev + PAGE_SIZE);
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [selectedCategory, searchQuery, sortBy, visibleCount]);

  const handleOpenConcierge = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by Category
    if (selectedCategory !== "All Collections") {
      result = result.filter((p) => matchesCategory(p, selectedCategory));
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.categories &&
            p.categories.some((c) => c.toLowerCase().includes(q)))
      );
    }

    // Sort Products
    if (sortBy === "low-to-high") {
      result.sort((a, b) => a.numericPrice - b.numericPrice);
    } else if (sortBy === "high-to-low") {
      result.sort((a, b) => b.numericPrice - a.numericPrice);
    } else if (sortBy === "code") {
      result.sort((a, b) => a.code.localeCompare(b.code));
    }

    return result;
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-espresso font-light">
      {/* Main Sticky Header */}
      <Navbar onOpenConcierge={handleOpenConcierge} />

      {/* Catalogue Content */}
      <main className="w-full flex-grow">
        {/* Catalogue Editorial Hero Header */}
        <section className="w-full bg-canvas py-12 sm:py-16 border-b border-borderdelicate/80 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
            <div className="max-w-3xl animate-luxury-fade-up">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] uppercase tracking-[0.3em] text-golddeep font-medium">
                  Full Collection
                </span>
                <span className="text-mute/60">•</span>
                <span className="text-[10px] uppercase tracking-[0.24em] text-mute">
                  Catalogue 2026
                </span>
              </div>
              <h1 className="serif-display text-4xl sm:text-6xl text-espresso font-normal tracking-tight mb-4">
                The Product Catalogue
              </h1>
              <p className="text-[14px] sm:text-[16px] text-subdued font-light leading-relaxed">
                Explore our complete range of silver-plated brassware, decorative gift boxes,
                traditional puja kalash, and handcrafted centerpieces.
              </p>
            </div>

            {/* Filter & Search Bar */}
            <div className="mt-8 pt-8 border-t border-borderdelicate/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 animate-luxury-fade-up delay-100">
              {/* Search Box */}
              <div className="relative flex-grow max-w-md">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-mute text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search by product code (e.g. JGM-0076) or category..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="w-full bg-surface border border-borderdelicate pl-10 pr-4 py-3 min-h-[44px] text-xs text-espresso placeholder:text-mute focus:outline-none focus:border-espresso transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-espresso text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Controls: Category Dropdown & Sort Selector */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Category Dropdown (Mobile-First Accessible) */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-mute whitespace-nowrap hidden sm:inline">
                    Category:
                  </span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategorySelect(e.target.value)}
                    className="w-full sm:w-auto bg-surface border border-borderdelicate px-4 py-3 min-h-[44px] text-xs uppercase tracking-[0.15em] text-espresso focus:outline-none focus:border-espresso cursor-pointer"
                    aria-label="Filter by Category"
                  >
                    {CATEGORIES.map((cat) => {
                      const count = categoryCounts[cat] ?? 0;
                      return (
                        <option key={cat} value={cat}>
                          {cat} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-mute whitespace-nowrap hidden sm:inline">
                    Sort By:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(
                        e.target.value as
                          | "featured"
                          | "low-to-high"
                          | "high-to-low"
                          | "code"
                      );
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="w-full sm:w-auto bg-surface border border-borderdelicate px-4 py-3 min-h-[44px] text-xs uppercase tracking-[0.15em] text-espresso focus:outline-none focus:border-espresso cursor-pointer"
                    aria-label="Sort Products"
                  >
                    <option value="featured">Featured Curations</option>
                    <option value="low-to-high">Price: Low to High</option>
                    <option value="high-to-low">Price: High to Low</option>
                    <option value="code">Catalogue Code</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Products Grid & Category Navigation */}
        <section className="w-full bg-surface py-12 sm:py-20 px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            {/* Category Filter Horizontal Strip with Left/Right Chevrons & Piece Counts */}
            <div className="relative mb-8 sm:mb-12 border-b border-borderdelicate/80 pb-4">
              <div className="flex items-center gap-2">
                {/* Left Scroll Button */}
                <button
                  type="button"
                  onClick={() => scrollCategoryStrip("left")}
                  className="hidden sm:flex shrink-0 w-9 h-9 items-center justify-center border border-borderdelicate bg-alabaster hover:bg-espresso hover:text-alabaster text-espresso transition-colors cursor-pointer"
                  aria-label="Scroll categories left"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    chevron_left
                  </span>
                </button>

                {/* Scrollable Categories List */}
                <div
                  ref={categoryStripRef}
                  className="flex overflow-x-auto no-scrollbar gap-2 scroll-smooth py-1 px-1 touch-pan-x w-full"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  {CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat;
                    const count = categoryCounts[cat] ?? 0;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={(e) => {
                          handleCategorySelect(cat);
                          e.currentTarget.scrollIntoView({
                            behavior: "smooth",
                            inline: "center",
                            block: "nearest",
                          });
                        }}
                        className={`px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] font-medium transition-all cursor-pointer whitespace-nowrap min-h-[44px] flex items-center gap-2 shrink-0 active:scale-95 ${
                          isSelected
                            ? "bg-espresso text-alabaster shadow-sm ring-1 ring-espresso"
                            : "bg-alabaster border border-borderdelicate text-subdued hover:text-espresso hover:border-espresso"
                        }`}
                      >
                        <span>{cat}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                            isSelected
                              ? "bg-alabaster/20 text-alabaster"
                              : "bg-canvas text-mute"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Scroll Button */}
                <button
                  type="button"
                  onClick={() => scrollCategoryStrip("right")}
                  className="hidden sm:flex shrink-0 w-9 h-9 items-center justify-center border border-borderdelicate bg-alabaster hover:bg-espresso hover:text-alabaster text-espresso transition-colors cursor-pointer"
                  aria-label="Scroll categories right"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    chevron_right
                  </span>
                </button>
              </div>

              {/* Mobile Swipe Hint */}
              <div className="flex sm:hidden items-center justify-between text-[9px] uppercase tracking-[0.2em] text-mute pt-2 px-1">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">
                    swipe
                  </span>
                  Swipe categories or use dropdown above
                </span>
                <span className="font-medium text-golddeep">
                  {selectedCategory}
                </span>
              </div>
            </div>

            {/* Results Summary Bar */}
            <div className="flex items-center justify-between pb-6 mb-8 text-[11px] uppercase tracking-[0.2em] text-mute border-b border-borderdelicate/40">
              <span>
                Showing {filteredAndSortedProducts.length} of{" "}
                {initialProducts.length} Products
              </span>
              {(selectedCategory !== "All Collections" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    handleCategorySelect("All Collections");
                    setSearchQuery("");
                  }}
                  className="text-golddeep hover:text-espresso underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Products Grid */}
            {filteredAndSortedProducts.length > 0 ? (
              <>
                <div
                  key={`${selectedCategory}-${sortBy}`}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 animate-luxury-fade-in"
                >
                  {filteredAndSortedProducts
                    .slice(0, visibleCount)
                    .map((product, index) => (
                      <Reveal key={product.id} delayMs={(index % 4) * 60}>
                        <ProductCard product={product} />
                      </Reveal>
                    ))}
                </div>

                {visibleCount < filteredAndSortedProducts.length && (
                  <div
                    ref={loadMoreRef}
                    className="mt-10 flex flex-col items-center justify-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(prev + PAGE_SIZE, filteredAndSortedProducts.length)
                        )
                      }
                      className="px-7 py-3 border border-borderdelicate bg-surface hover:border-espresso text-espresso text-[10px] uppercase tracking-[0.22em] font-medium transition-colors cursor-pointer"
                    >
                      Load More Products ({filteredAndSortedProducts.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-20 text-center flex flex-col items-center">
                <span className="serif-display text-2xl text-subdued mb-2 italic">
                  No matching products found
                </span>
                <p className="text-[13px] text-mute mb-6 max-w-md">
                  We could not find any product matching &ldquo;{searchQuery}
                  &rdquo;. Please refine your search criteria or request a
                  custom order.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory("All Collections");
                    setSearchQuery("");
                  }}
                  className="px-6 py-3 bg-espresso text-alabaster text-[10px] uppercase tracking-[0.2em] font-medium"
                >
                  View All Collections
                </button>
              </div>
            )}

            {/* Custom Order Banner */}
            <div className="mt-20 p-8 sm:p-12 bg-canvas border border-borderdelicate/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="text-[10px] uppercase tracking-[0.3em] text-golddeep font-medium block mb-2">
                  Bespoke Orders
                </span>
                <h3 className="serif-display text-2xl sm:text-3xl text-espresso font-normal mb-2">
                  Custom &amp; Bulk Order Inquiry
                </h3>
                <p className="text-[13px] text-subdued font-light leading-relaxed">
                  Looking for a custom size kalash, personalized engraving,
                  wedding gifts, or corporate orders?
                </p>
              </div>
              <button
                onClick={handleOpenConcierge}
                className="px-8 py-4 bg-espresso text-alabaster hover:bg-[#2A2622] text-[11px] uppercase tracking-[0.24em] font-medium transition-all cursor-pointer whitespace-nowrap min-h-[48px] w-full md:w-auto text-center"
              >
                Request Custom Order
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Bespoke Inquiry Modal */}
      <InquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={selectedProduct}
      />
    </div>
  );
}
