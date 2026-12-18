"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ProductData {
  id: string;
  code: string;
  price: string;
  numericPrice: number;
  category: string;
  categories: string[];
  image: string;
  images?: string[];
  description?: string;
  dimensions?: string;
  relatedProducts?: string[];
  inStock?: boolean;
  visible?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

const MAX_FEATURED = 6;

const AVAILABLE_CATEGORIES = [
  "Home Decor",
  "Festive Items",
  "New Arrivals",
  "Candle Wear",
  "Gift Boxes",
  "Photo Frames",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilterCategory, setSelectedFilterCategory] = useState("All");

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductData | null>(null);

  // Form Fields
  const [code, setCode] = useState("");
  const [numericPrice, setNumericPrice] = useState<string>("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(AVAILABLE_CATEGORIES[0]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    AVAILABLE_CATEGORIES[0],
  ]);
  const [image, setImage] = useState(""); // Cover Image
  const [images, setImages] = useState<string[]>([]); // Rest of the images (Gallery)
  const [description, setDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [relatedProducts, setRelatedProducts] = useState<string[]>([]);
  const [relatedDropdownOpen, setRelatedDropdownOpen] = useState(false);
  const [relatedSearch, setRelatedSearch] = useState("");
  const [inStock, setInStock] = useState(true);
  const [visible, setVisible] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState<string | null>(null);
  const [featuredNotice, setFeaturedNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Upload States
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);

  // Hidden File Input Refs
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Delete & Toast State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [copiedProductId, setCopiedProductId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const handleCopyProductLink = async (p: ProductData) => {
    const productUrl = `${window.location.origin}/products/${encodeURIComponent(p.code)}`;
    try {
      await navigator.clipboard.writeText(productUrl);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = productUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedProductId(p.id);
    showToast("success", "Link copied");
    setTimeout(() => {
      setCopiedProductId((current) => (current === p.id ? null : current));
    }, 2000);
  };

  // Check auth and load products
  useEffect(() => {
    async function checkAuthAndLoad() {
      try {
        const authRes = await fetch("/api/admin/auth");
        if (!authRes.ok) {
          router.push("/admin/login");
          return;
        }

        await fetchProducts();
      } catch {
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuthAndLoad();
  }, [router]);

  async function fetchProducts() {
    try {
      const res = await fetch(`/api/products?admin=1&t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      router.push("/admin/login");
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setCode("");
    setNumericPrice("");
    setPrice("");
    setCategory(AVAILABLE_CATEGORIES[0]);
    setSelectedCategories([AVAILABLE_CATEGORIES[0]]);
    setImage("");
    setImages([]);
    setDescription("");
    setDimensions("");
    setRelatedProducts([]);
    setRelatedDropdownOpen(false);
    setRelatedSearch("");
    setInStock(true);
    setVisible(true);
    setFeatured(false);
    setFormError(null);
    setUploadError(null);
    setIsDraggingCover(false);
    setIsDraggingGallery(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: ProductData) => {
    setEditingProduct(p);
    setCode(p.code);
    setNumericPrice(String(p.numericPrice));
    setPrice(p.price);
    setCategory(p.category);
    setSelectedCategories(
      p.categories && p.categories.length > 0 ? p.categories : [p.category]
    );
    setImage(p.image);
    setImages(p.images && Array.isArray(p.images) ? p.images : []);
    setDescription(p.description || "");
    setDimensions(p.dimensions || "");
    const normalizedRelatedIds = Array.isArray(p.relatedProducts)
      ? Array.from(
          new Set(
            p.relatedProducts
              .map((ref) => {
                const match = products.find(
                  (item) => item.id === ref || item.code.toUpperCase() === ref.toUpperCase()
                );
                return match ? match.id : ref;
              })
              .filter((id) => id && id !== p.id)
          )
        )
      : [];
    setRelatedProducts(normalizedRelatedIds);
    setRelatedDropdownOpen(false);
    setRelatedSearch("");
    setInStock(p.inStock ?? true);
    setVisible(p.visible ?? true);
    setFeatured(Boolean(p.featured));
    setFormError(null);
    setUploadError(null);
    setIsDraggingCover(false);
    setIsDraggingGallery(false);
    setIsModalOpen(true);
  };

  const featuredCount = products.filter((p) => p.featured).length;

  const handleToggleFeatured = async (p: ProductData) => {
    const nextFeatured = !p.featured;
    setFeaturedNotice(null);

    if (nextFeatured && featuredCount >= MAX_FEATURED) {
      setFeaturedNotice(
        `Maximum of ${MAX_FEATURED} featured specimens reached (${featuredCount}/${MAX_FEATURED}). Unstar an existing featured piece first.`
      );
      setTimeout(() => setFeaturedNotice(null), 5000);
      return;
    }

    setTogglingFeaturedId(p.id);
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: nextFeatured }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeaturedNotice(data.error || "Failed to update featured status.");
        showToast("error", data.error || "Failed to update featured status.");
        setTimeout(() => setFeaturedNotice(null), 5000);
      } else {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === p.id ? { ...item, featured: nextFeatured } : item
          )
        );
        showToast(
          "success",
          nextFeatured
            ? `Added ${p.code} to Featured Collection`
            : `Removed ${p.code} from Featured Collection`
        );
      }
    } catch {
      setFeaturedNotice("Network error while updating featured status.");
      showToast("error", "Network error while updating featured status.");
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  const handleToggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length === 1) return; // Keep at least one
      const updated = selectedCategories.filter((c) => c !== cat);
      setSelectedCategories(updated);
      if (category === cat && updated.length > 0) {
        setCategory(updated[0]);
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };


  const handleNumericPriceChange = (rawValue: string) => {
    setNumericPrice(rawValue);
    const parsed = parseFloat(rawValue);
    if (!rawValue.trim() || isNaN(parsed)) {
      setPrice("");
    } else {
      setPrice(`₹${parsed.toLocaleString("en-IN")}`);
    }
  };

  // Compress & resize image on client (max 800x800 WebP) for fast, free cloud DB & WhatsApp OG preview support
  const compressImageFile = (file: File, maxDim = 800, quality = 0.8): Promise<File> => {
    return new Promise((resolve) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.fillStyle = "#FAF7F2";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const compressedFile = new File(
              [blob],
              file.name.replace(/\.[^.]+$/, ".webp"),
              { type: "image/webp" }
            );
            resolve(compressedFile);
          },
          "image/webp",
          quality
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  };

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError(`File "${file.name}" is not a valid image.`);
      return;
    }

    setUploadingCover(true);
    setUploadError(null);

    try {
      const optimizedFile = await compressImageFile(file);
      const formData = new FormData();
      formData.append("file", optimizedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
      } else {
        setUploadError(data.error || "Failed to upload cover image.");
      }
    } catch {
      setUploadError("Network error while uploading cover image.");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  // Upload Cover Image Handler
  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadCoverFile(file);
  };

  const handleCoverDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploadingCover) {
      setIsDraggingCover(true);
    }
  };

  const handleCoverDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingCover(false);
  };

  const handleCoverDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingCover(false);
    if (uploadingCover) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadCoverFile(file);
    }
  };

  const uploadGalleryFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const invalidFile = fileArray.find((f) => !f.type.startsWith("image/"));
    if (invalidFile) {
      setUploadError(`File "${invalidFile.name}" is not a valid image.`);
      return;
    }

    setUploadingGallery(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      for (const file of fileArray) {
        const optimizedFile = await compressImageFile(file);
        formData.append("files", optimizedFile);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && Array.isArray(data.urls)) {
        setImages((prev) => [...prev, ...data.urls]);
      } else {
        setUploadError(data.error || "Failed to upload additional gallery images.");
      }
    } catch {
      setUploadError("Network error while uploading gallery images.");
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  // Upload Additional Gallery Images Handler
  const handleUploadGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await uploadGalleryFiles(files);
  };

  const handleGalleryDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploadingGallery) {
      setIsDraggingGallery(true);
    }
  };

  const handleGalleryDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingGallery(false);
  };

  const handleGalleryDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingGallery(false);
    if (uploadingGallery) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await uploadGalleryFiles(files);
    }
  };

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!code.trim()) {
      setFormError("Please enter a product code.");
      return;
    }

    if (selectedCategories.length === 0) {
      setFormError("Please select at least one category.");
      return;
    }

    const parsedPrice = parseFloat(String(numericPrice));
    if (!String(numericPrice).trim() || isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError("Please enter a valid price for this specimen.");
      return;
    }

    if (!image.trim()) {
      setFormError("Please upload or provide a Cover Image for this specimen.");
      return;
    }

    setSubmitting(true);

    const formattedCode = code.trim().toUpperCase();
    const primaryCategory =
      selectedCategories.includes(category)
        ? category
        : (selectedCategories[0] || category);

    const payload = {
      code: formattedCode,
      price: price.trim() || `₹${parsedPrice.toLocaleString("en-IN")}`,
      numericPrice: parsedPrice,
      category: primaryCategory,
      categories: selectedCategories,
      image: image.trim(),
      images,
      description: description.trim(),
      dimensions: dimensions.trim(),
      relatedProducts,
      inStock,
      visible,
      featured,
    };

    try {
      if (editingProduct) {
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Failed to update specimen");
          setSubmitting(false);
          return;
        }
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Failed to create specimen");
          setSubmitting(false);
          return;
        }
      }

      await fetchProducts();
      setIsModalOpen(false);
      showToast(
        "success",
        editingProduct
          ? `Product ${formattedCode} updated successfully`
          : `Product ${formattedCode} created successfully`
      );
    } catch {
      setFormError("Server request failed. Please check connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const target = products.find((p) => p.id === id);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
        setDeleteConfirmId(null);
        showToast("success", `Product ${target?.code || ""} deleted`.trim());
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("error", data.error || "Failed to delete product. Please retry.");
      }
    } catch {
      showToast("error", "Error contacting database while deleting product.");
    }
  };

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      searchQuery.trim() === "" ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat =
      selectedFilterCategory === "All" ||
      (selectedFilterCategory === "Featured" && Boolean(p.featured)) ||
      p.category.toLowerCase() === selectedFilterCategory.toLowerCase() ||
      (p.categories &&
        p.categories.some(
          (c) => c.toLowerCase() === selectedFilterCategory.toLowerCase()
        ));

    return matchesSearch && matchesCat;
  });

  const handleMoveProduct = async (
    productId: string,
    direction: "up" | "down"
  ) => {
    const visibleIdx = filteredProducts.findIndex((p) => p.id === productId);
    if (visibleIdx === -1) return;

    const targetVisibleIdx =
      direction === "up" ? visibleIdx - 1 : visibleIdx + 1;
    if (
      targetVisibleIdx < 0 ||
      targetVisibleIdx >= filteredProducts.length
    ) {
      return;
    }

    const currentItem = filteredProducts[visibleIdx];
    const targetItem = filteredProducts[targetVisibleIdx];

    const masterIdxA = products.findIndex((p) => p.id === currentItem.id);
    const masterIdxB = products.findIndex((p) => p.id === targetItem.id);
    if (masterIdxA === -1 || masterIdxB === -1) return;

    const updated = [...products];
    const temp = updated[masterIdxA];
    updated[masterIdxA] = updated[masterIdxB];
    updated[masterIdxB] = temp;

    const reindexed = updated.map((item, idx) => ({
      ...item,
      sortOrder: idx,
    }));

    setProducts(reindexed);

    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            { id: reindexed[masterIdxA].id, sortOrder: masterIdxA },
            { id: reindexed[masterIdxB].id, sortOrder: masterIdxB },
          ],
        }),
      });
      if (!res.ok) {
        showToast("error", "Failed to save new product order.");
        await fetchProducts();
      } else {
        showToast("success", "Product order updated");
      }
    } catch (err) {
      console.error("Failed to save new product order:", err);
      showToast("error", "Network error while saving product order.");
      await fetchProducts();
    }
  };

  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (p.numericPrice || 0),
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center text-espresso">
        <div className="flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[32px] animate-spin text-golddeep">
            progress_activity
          </span>
          <span className="text-xs uppercase tracking-[0.2em] font-medium text-mute">
            Loading Atelier Archive...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-alabaster text-espresso font-light flex flex-col">
      {/* Top Navigation Strip */}
      <header className="w-full bg-canvas border-b border-borderdelicate/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <Image
                alt="Mesh 'E' Decor"
                className="h-7 sm:h-8 w-auto object-contain shrink-0"
                src="/logo.jpg"
                width={32}
                height={32}
                unoptimized
              />
              <div className="border-l border-borderdelicate pl-2.5 sm:pl-3 truncate">
                <span className="serif-display text-sm sm:text-lg tracking-[0.12em] sm:tracking-[0.14em] uppercase text-espresso block leading-tight truncate">
                  Mesh ‘E’ Decor
                </span>
                <span className="text-[8.5px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-golddeep font-medium block">
                  Curator Dashboard
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
            <Link
              href="/catalogue"
              target="_blank"
              className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-mute hover:text-espresso px-2.5 sm:px-3 py-1.5 sm:py-2 border border-borderdelicate hover:border-espresso transition-all flex items-center gap-1 min-h-[38px] sm:min-h-[40px]"
              title="View Live Boutique"
            >
              <span className="material-symbols-outlined text-[15px]">storefront</span>
              <span className="hidden xs:inline">Boutique</span>
            </Link>

            <button
              onClick={handleLogout}
              className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-espresso hover:bg-espresso hover:text-alabaster px-2.5 sm:px-3.5 py-1.5 sm:py-2 border border-espresso transition-all flex items-center gap-1 cursor-pointer min-h-[38px] sm:min-h-[40px]"
              title="Sign Out"
            >
              <span className="material-symbols-outlined text-[15px]">logout</span>
              <span className="hidden xs:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Content */}
      <main className="max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-12 py-6 sm:py-12 flex-grow">
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-10">
          <div className="bg-canvas border border-borderdelicate/80 p-3.5 sm:p-5 shadow-2xs">
            <span className="block text-mute uppercase tracking-[0.18em] text-[8.5px] sm:text-[9px] mb-1 font-medium truncate">
              Total Specimens
            </span>
            <span className="serif-display text-2xl sm:text-4xl text-espresso font-normal">
              {products.length}
            </span>
            <span className="block text-[10px] sm:text-[11px] text-mute mt-0.5 sm:mt-1">In Database</span>
          </div>

          <div className="bg-canvas border border-borderdelicate/80 p-3.5 sm:p-5 shadow-2xs">
            <span className="block text-mute uppercase tracking-[0.18em] text-[8.5px] sm:text-[9px] mb-1 font-medium truncate">
              Featured Pieces
            </span>
            <span className="serif-display text-2xl sm:text-4xl text-golddeep font-normal">
              {featuredCount} / {MAX_FEATURED}
            </span>
            <span className="block text-[10px] sm:text-[11px] text-mute mt-0.5 sm:mt-1">Homepage Showcase</span>
          </div>

          <div className="bg-canvas border border-borderdelicate/80 p-3.5 sm:p-5 shadow-2xs">
            <span className="block text-mute uppercase tracking-[0.18em] text-[8.5px] sm:text-[9px] mb-1 font-medium truncate">
              Catalog Value
            </span>
            <span className="serif-display text-lg sm:text-3xl text-espresso font-normal truncate block">
              ₹{totalInventoryValue.toLocaleString("en-IN")}
            </span>
            <span className="block text-[10px] sm:text-[11px] text-mute mt-0.5 sm:mt-1">Inventory Sum</span>
          </div>

          <div className="bg-canvas border border-borderdelicate/80 p-3.5 sm:p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="block text-mute uppercase tracking-[0.18em] text-[8.5px] sm:text-[9px] mb-1 font-medium truncate">
                Quick Action
              </span>
              <span className="text-[11px] sm:text-[12px] text-subdued font-light hidden sm:block">
                Add handcrafted piece
              </span>
            </div>
            <button
              onClick={handleOpenAddModal}
              className="mt-2 sm:mt-3 w-full py-2 sm:py-2.5 bg-espresso text-alabaster hover:bg-golddeep text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.22em] font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-h-[38px] sm:min-h-[40px]"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              <span>+ Add Piece</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Search, Category Filter, and Add Button */}
        <div className="bg-canvas border border-borderdelicate/80 p-3.5 sm:p-5 mb-6 sm:mb-8 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-grow">
            {/* Search Input */}
            <div className="relative flex-grow">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-mute text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search specimen code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-borderdelicate pl-10 pr-9 py-2.5 text-[15px] sm:text-xs text-espresso focus:outline-none focus:border-espresso transition-colors placeholder:text-mute min-h-[42px]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute hover:text-espresso text-xs p-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="shrink-0">
              <select
                value={selectedFilterCategory}
                onChange={(e) => setSelectedFilterCategory(e.target.value)}
                className="w-full sm:w-auto bg-surface border border-borderdelicate px-3.5 py-2.5 text-[15px] sm:text-xs text-espresso focus:outline-none focus:border-espresso transition-colors cursor-pointer min-h-[42px]"
              >
                <option value="All">All Categories ({products.length})</option>
                <option value="Featured">
                  ★ Featured Collection ({featuredCount}/{MAX_FEATURED})
                </option>
                {AVAILABLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="py-3 px-5 bg-espresso text-alabaster hover:bg-golddeep text-[11px] uppercase tracking-[0.2em] font-medium transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shrink-0 min-h-[44px] w-full sm:w-auto"
          >
            <span className="material-symbols-outlined text-[17px]">add_circle</span>
            <span>New Specimen</span>
          </button>
        </div>

        {featuredNotice && (
          <div className="mb-5 p-3.5 bg-amber-50 border border-golddeep/60 text-espresso text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-golddeep shrink-0">
                star
              </span>
              <span>{featuredNotice}</span>
            </div>
            <button
              onClick={() => setFeaturedNotice(null)}
              className="text-mute hover:text-espresso text-xs px-1.5 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* MOBILE SPECIMEN CARDS (Visible on phone/tablet < md) */}
        <div className="md:hidden space-y-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-canvas border border-borderdelicate/80 p-8 text-center text-subdued shadow-2xs">
              <span className="material-symbols-outlined text-[36px] text-mute block mb-2 mx-auto">
                inventory_2
              </span>
              <p className="text-sm text-espresso font-medium">No specimens found</p>
              <p className="text-xs text-mute mt-1">Try clearing your search query or filters</p>
            </div>
          ) : (
            filteredProducts.map((p, index) => (
              <div
                key={p.id}
                className="bg-canvas border border-borderdelicate/90 p-3.5 shadow-xs relative flex flex-col gap-3 transition-all"
              >
                {/* Position / Order Control Bar */}
                <div className="flex items-center justify-between bg-surface border border-borderdelicate/80 px-2.5 py-1.5">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-mute font-medium">
                    Position <strong className="text-espresso font-mono">#{index + 1}</strong>
                  </span>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveProduct(p.id, "up")}
                      disabled={index === 0}
                      className="px-2.5 py-1 bg-canvas border border-borderdelicate text-espresso hover:border-espresso disabled:opacity-35 disabled:pointer-events-none text-[10px] uppercase tracking-wider font-medium flex items-center gap-0.5 cursor-pointer"
                      title="Move Up"
                    >
                      <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
                      <span>Up</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveProduct(p.id, "down")}
                      disabled={index === filteredProducts.length - 1}
                      className="px-2.5 py-1 bg-canvas border border-borderdelicate text-espresso hover:border-espresso disabled:opacity-35 disabled:pointer-events-none text-[10px] uppercase tracking-wider font-medium flex items-center gap-0.5 cursor-pointer"
                      title="Move Down"
                    >
                      <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
                      <span>Down</span>
                    </button>
                  </div>
                </div>
                {/* Top row: 1:1 Cover Thumbnail + Details */}
                <div className="flex items-start gap-3">
                  <div className="relative w-20 h-20 aspect-square bg-espresso/5 border border-borderdelicate overflow-hidden shrink-0 shadow-2xs">
                    <Image
                      src={p.image}
                      alt={p.code}
                      fill
                      className="object-cover object-center"
                      unoptimized
                    />
                  </div>

                  <div className="flex-grow min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="font-mono text-base font-bold text-espresso tracking-wider block truncate">
                        {p.code}
                      </span>
                      <span className="serif-display text-base font-medium text-espresso shrink-0">
                        {p.price}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="inline-block px-2 py-0.5 bg-surface border border-borderdelicate text-[9px] uppercase tracking-wider text-espresso font-medium">
                        {p.category}
                      </span>

                      {p.images && p.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono text-golddeep font-medium bg-golddeep/10 px-1.5 py-0.5 border border-golddeep/20">
                          <span className="material-symbols-outlined text-[13px]">photo_library</span>
                          +{p.images.length}
                        </span>
                      )}
                    </div>

                    {p.categories && p.categories.filter((c) => c !== p.category).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {p.categories
                          .filter((c) => c !== p.category)
                          .map((cat) => (
                            <span
                              key={cat}
                              className="text-[8.5px] uppercase tracking-wider px-1.5 py-0.5 bg-alabaster border border-borderdelicate/60 text-mute"
                            >
                              {cat}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Full Touch Action Bar */}
                <div className="pt-2.5 border-t border-borderdelicate/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(p)}
                    disabled={togglingFeaturedId === p.id}
                    className={`py-2 px-3 border text-[11px] uppercase tracking-wider font-medium flex items-center justify-center gap-1 min-h-[40px] cursor-pointer transition-colors ${
                      p.featured
                        ? "bg-amber-50 border-golddeep text-golddeep font-semibold"
                        : "bg-surface border-borderdelicate text-mute hover:text-espresso"
                    }`}
                    title={p.featured ? "Remove from Featured" : "Add to Featured (Max 6)"}
                  >
                    <span className="text-sm leading-none">
                      {p.featured ? "★" : "☆"}
                    </span>
                  </button>

                  <Link
                    href={`/products/${p.code}`}
                    target="_blank"
                    className="flex-1 py-2 px-2.5 bg-surface border border-borderdelicate text-mute hover:text-espresso text-[10px] uppercase tracking-wider font-medium flex items-center justify-center gap-1.5 min-h-[40px] active:bg-canvas"
                  >
                    <span className="material-symbols-outlined text-[15px]">visibility</span>
                    <span>Preview</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyProductLink(p)}
                    className={`flex-1 py-2 px-2.5 border text-[10px] uppercase tracking-wider font-medium flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer transition-colors ${
                      copiedProductId === p.id
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-surface border-borderdelicate text-mute hover:text-espresso active:bg-canvas"
                    }`}
                    title="Copy product link"
                  >
                    {copiedProductId === p.id ? (
                      <span className="material-symbols-outlined text-[15px]">check</span>
                    ) : (
                      <svg
                        className="w-[15px] h-[15px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>
                    )}
                    <span>{copiedProductId === p.id ? "Link copied" : "Share"}</span>
                  </button>

                  <button
                    onClick={() => handleOpenEditModal(p)}
                    className="flex-1 py-2 px-2.5 bg-surface border border-espresso text-espresso hover:bg-espresso hover:text-alabaster text-[10px] uppercase tracking-wider font-medium flex items-center justify-center gap-1.5 min-h-[40px] active:bg-espresso active:text-white cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    <span>Edit</span>
                  </button>

                  {deleteConfirmId === p.id ? (
                    <div className="flex-1 flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="flex-1 py-2 px-1 bg-red-600 text-white text-[9.5px] uppercase tracking-wider font-bold hover:bg-red-700 min-h-[40px] cursor-pointer"
                      >
                        Delete?
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="py-2 px-2 bg-surface border border-borderdelicate text-subdued text-[10px] min-h-[40px] cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(p.id)}
                      className="py-2 px-3 bg-surface border border-red-200 text-red-700 hover:bg-red-50 text-[10px] uppercase tracking-wider font-medium flex items-center justify-center gap-1 min-h-[40px] cursor-pointer"
                      title="Delete specimen"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* DESKTOP PRODUCTS TABLE (Visible on md+) */}
        <div className="hidden md:block bg-canvas border border-borderdelicate/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-borderdelicate bg-surface/80 text-[10px] uppercase tracking-[0.2em] text-mute font-medium">
                  <th className="py-4 px-4 sm:px-5">Order</th>
                  <th className="py-4 px-4">Cover (1:1)</th>
                  <th className="py-4 px-4">Product Code & Details</th>
                  <th className="py-4 px-4">Gallery</th>
                  <th className="py-4 px-4">Category & Tags</th>
                  <th className="py-4 px-4">Price</th>
                  <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderdelicate/60 text-espresso">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-subdued">
                      <span className="material-symbols-outlined text-[32px] text-mute block mb-2">
                        inventory_2
                      </span>
                      <span>No products matched the current filters.</span>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p, index) => (
                    <tr
                      key={p.id}
                      className="hover:bg-surface/50 transition-colors group"
                    >
                      {/* Position / Order Control Bar */}
                      <td className="py-3.5 px-4 sm:px-5">
                        <div className="inline-flex items-center border border-borderdelicate bg-surface shadow-2xs">
                          <button
                            type="button"
                            onClick={() => handleMoveProduct(p.id, "up")}
                            disabled={index === 0}
                            className="p-1.5 text-espresso hover:bg-espresso hover:text-alabaster disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                            title="Move Up"
                          >
                            <span className="material-symbols-outlined text-[15px] block">
                              arrow_upward
                            </span>
                          </button>
                          <span className="px-2 py-1 text-[11px] font-mono font-semibold text-espresso border-x border-borderdelicate min-w-[32px] text-center">
                            #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMoveProduct(p.id, "down")}
                            disabled={index === filteredProducts.length - 1}
                            className="p-1.5 text-espresso hover:bg-espresso hover:text-alabaster disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                            title="Move Down"
                          >
                            <span className="material-symbols-outlined text-[15px] block">
                              arrow_downward
                            </span>
                          </button>
                        </div>
                      </td>

                      {/* Image Thumbnail (1:1 Square) */}
                      <td className="py-3.5 px-4">
                        <div className="relative w-14 h-14 aspect-square bg-espresso/5 border border-borderdelicate overflow-hidden shrink-0 shadow-2xs">
                          <Image
                            src={p.image}
                            alt={p.code}
                            fill
                            className="object-cover object-center"
                            unoptimized
                          />
                        </div>
                      </td>

                      {/* Product Code & Details */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-sm sm:text-base text-espresso font-semibold tracking-wider">
                          {p.code}
                        </div>
                      </td>

                      {/* Gallery count & preview */}
                      <td className="py-3.5 px-4">
                        {p.images && p.images.length > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px] text-golddeep">
                              photo_library
                            </span>
                            <span className="text-[11px] font-medium text-espresso">
                              +{p.images.length} views
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-mute italic">Cover only</span>
                        )}
                      </td>

                      {/* Category & Tags */}
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 bg-surface border border-borderdelicate text-[10px] uppercase tracking-wider text-espresso font-medium mb-1">
                          {p.category}
                        </span>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {p.categories
                            ?.filter((c) => c !== p.category)
                            .map((cat) => (
                              <span
                                key={cat}
                                className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-canvas border border-borderdelicate/70 text-subdued"
                              >
                                {cat}
                              </span>
                            ))}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4">
                        <span className="serif-display text-base font-medium text-espresso">
                          {p.price}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(p)}
                            disabled={togglingFeaturedId === p.id}
                            className={`px-2 py-1 border transition-all cursor-pointer text-sm leading-none ${
                              p.featured
                                ? "text-golddeep border-golddeep/50 bg-amber-50/80"
                                : "text-mute hover:text-golddeep border-transparent hover:border-borderdelicate"
                            }`}
                            title={
                              p.featured
                                ? "Featured on Homepage (Click to unstar)"
                                : `Star as Featured (${featuredCount}/${MAX_FEATURED})`
                            }
                          >
                            {p.featured ? "★" : "☆"}
                          </button>

                          <Link
                            href={`/products/${p.code}`}
                            target="_blank"
                            className="p-1.5 text-mute hover:text-espresso border border-transparent hover:border-borderdelicate transition-all"
                            title="Preview on Boutique"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              visibility
                            </span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleCopyProductLink(p)}
                            className={`p-1.5 border transition-all cursor-pointer ${
                              copiedProductId === p.id
                                ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                                : "text-mute hover:text-espresso border-transparent hover:border-borderdelicate"
                            }`}
                            title="Copy product link"
                          >
                            {copiedProductId === p.id ? (
                              <span className="material-symbols-outlined text-[17px]">
                                check
                              </span>
                            ) : (
                              <svg
                                className="w-[17px] h-[17px]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <circle cx="18" cy="5" r="3" />
                                <circle cx="6" cy="12" r="3" />
                                <circle cx="18" cy="19" r="3" />
                                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                              </svg>
                            )}
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-espresso hover:text-golddeep border border-transparent hover:border-borderdelicate transition-all cursor-pointer"
                            title="Edit Product"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              edit
                            </span>
                          </button>

                          {deleteConfirmId === p.id ? (
                            <div className="inline-flex items-center gap-1 bg-red-50 p-1 border border-red-200">
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="px-2 py-0.5 bg-red-600 text-white text-[10px] uppercase font-bold hover:bg-red-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-1.5 py-0.5 text-subdued hover:text-espresso text-[10px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(p.id)}
                              className="p-1.5 text-mute hover:text-red-700 border border-transparent hover:border-borderdelicate transition-all cursor-pointer"
                              title="Delete Product"
                            >
                              <span className="material-symbols-outlined text-[17px]">
                                delete
                              </span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-espresso/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-alabaster border border-goldaccent/50 max-w-3xl w-full p-4 sm:p-7 relative shadow-2xl overflow-y-auto max-h-[94vh] flex flex-col">
            {/* Sticky Modal Header */}
            <div className="sticky top-0 bg-alabaster z-20 pb-3 border-b border-borderdelicate/80 mb-4 flex items-center justify-between gap-2">
              <div className="min-w-0 pr-2">
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] text-golddeep font-semibold block truncate">
                  {editingProduct ? "Specimen Modification" : "New Collection Addition"}
                </span>
                <h3 className="serif-display text-xl sm:text-2xl text-espresso font-normal truncate">
                  {editingProduct ? `Edit ${editingProduct.code}` : "Add New Handcrafted Specimen"}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-mute hover:text-espresso p-1.5 border border-borderdelicate hover:border-espresso cursor-pointer shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Ideal Image Dimension Guideline Alert */}
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-surface border border-goldaccent/40 rounded-none text-xs">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <span className="material-symbols-outlined text-[18px] sm:text-[20px] text-golddeep shrink-0 mt-0.5">
                  aspect_ratio
                </span>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-espresso uppercase tracking-wider text-[10.5px] sm:text-[11px]">
                      Ideal Image Spec: 1:1 Aspect Ratio (Square)
                    </span>
                    <span className="px-1.5 py-0.5 bg-golddeep/15 text-golddeep border border-golddeep/30 text-[8.5px] font-semibold uppercase tracking-wider">
                      Recommended 1000 × 1000 px
                    </span>
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] text-subdued font-light leading-relaxed">
                    Square (1:1) images ensure your brassware specimens look impeccably framed and razor-sharp across boutique cards, catalog grids, and mobile screens.
                  </p>
                </div>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{formError}</span>
              </div>
            )}

            {uploadError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">cloud_off</span>
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitProduct} className="flex flex-col gap-4 sm:gap-5 text-xs">
              {/* Product Code & Featured Star Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-3.5 sm:gap-4">
                <div className="flex-grow">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JGM-0140"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-surface border border-borderdelicate p-2.5 text-[16px] sm:text-xs text-espresso font-mono uppercase focus:outline-none focus:border-espresso min-h-[42px]"
                  />
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !featured &&
                        featuredCount >= MAX_FEATURED &&
                        !editingProduct?.featured
                      ) {
                        setFormError(
                          `Featured Collection is limited to ${MAX_FEATURED} specimens (${featuredCount}/${MAX_FEATURED}). Unstar an existing piece first.`
                        );
                        return;
                      }
                      setFormError(null);
                      setFeatured(!featured);
                    }}
                    className={`w-full sm:w-auto px-4 py-2.5 border text-[10px] uppercase tracking-[0.18em] font-medium transition-all cursor-pointer min-h-[42px] flex items-center justify-center gap-2 ${
                      featured
                        ? "bg-amber-50 border-golddeep text-espresso font-semibold"
                        : "bg-surface border-borderdelicate text-mute hover:text-espresso"
                    }`}
                  >
                    <span className="text-sm text-golddeep leading-none">
                      {featured ? "★" : "☆"}
                    </span>
                    <span>
                      {featured ? "Featured on Home" : "Set as Featured"} ({featuredCount}/{MAX_FEATURED})
                    </span>
                  </button>
                </div>
              </div>

              {/* Stock Availability & Catalogue Visibility Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center justify-between gap-3 p-3 bg-surface border border-borderdelicate">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-espresso font-semibold">
                      Stock Availability
                    </span>
                    <span className="text-[11px] text-mute">
                      {inStock
                        ? "In Stock — available to order"
                        : "Out of Stock — shown as unavailable"}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={inStock}
                    onClick={() => setInStock((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      inStock ? "bg-emerald-600" : "bg-red-500/80"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        inStock ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-3 bg-surface border border-borderdelicate">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-espresso font-semibold">
                      Catalogue Visibility
                    </span>
                    <span className="text-[11px] text-mute">
                      {visible
                        ? "Listed — visible in storefront"
                        : "Hidden — unlisted from catalogue"}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={visible}
                    onClick={() => setVisible((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      visible ? "bg-espresso" : "bg-mute/40"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        visible ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Price & Primary Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                    Price (INR ₹) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="e.g. 5000"
                      value={numericPrice}
                      onChange={(e) => handleNumericPriceChange(e.target.value)}
                      className="w-full bg-surface border border-borderdelicate p-2.5 text-[16px] sm:text-xs text-espresso font-medium focus:outline-none focus:border-espresso min-h-[42px]"
                    />
                    <span className="px-3 py-2.5 bg-canvas border border-borderdelicate text-espresso whitespace-nowrap font-medium min-h-[42px] flex items-center text-xs">
                      {price || "₹—"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                    Primary Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setCategory(newCat);
                      if (!selectedCategories.includes(newCat)) {
                        setSelectedCategories([...selectedCategories, newCat]);
                      }
                    }}
                    className="w-full bg-surface border border-borderdelicate p-2.5 text-[16px] sm:text-xs text-espresso focus:outline-none focus:border-espresso cursor-pointer min-h-[42px]"
                  >
                    {AVAILABLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multi-category tags */}
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1.5 font-medium">
                  Additional Category Tags (Display in multiple collections)
                </label>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 bg-canvas p-2.5 sm:p-3 border border-borderdelicate">
                  {AVAILABLE_CATEGORIES.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => handleToggleCategory(cat)}
                        className={`px-2.5 sm:px-3 py-1.5 text-[10px] uppercase tracking-wider font-medium border transition-all cursor-pointer min-h-[36px] flex items-center gap-1 ${
                          active
                            ? "bg-espresso text-alabaster border-espresso"
                            : "bg-surface text-mute border-borderdelicate hover:text-espresso"
                        }`}
                      >
                        <span>{active ? "✓ " : "+ "}</span>
                        <span>{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* COVER IMAGE SECTION (1:1 Primary) */}
              <div
                onDragOver={handleCoverDragOver}
                onDragLeave={handleCoverDragLeave}
                onDrop={handleCoverDrop}
                className={`p-3.5 sm:p-4 border transition-all space-y-3 ${
                  isDraggingCover
                    ? "bg-amber-50/70 border-golddeep border-dashed ring-2 ring-golddeep/25"
                    : "bg-canvas border-borderdelicate/90"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-espresso block">
                      1. Cover Image * (1:1 Ratio)
                    </span>
                    <span className="text-[11px] text-mute font-light block">
                      Primary showcase image shown on catalogue cards and hero views.
                    </span>
                  </div>
                  <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-mono bg-surface border border-borderdelicate text-golddeep shrink-0">
                    1:1 Required
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-3.5 sm:gap-4">
                  {/* Square Cover Preview Container */}
                  <div
                    onClick={() => !uploadingCover && coverInputRef.current?.click()}
                    className={`relative w-28 h-28 aspect-square bg-surface border-2 border-dashed flex items-center justify-center overflow-hidden shrink-0 shadow-2xs cursor-pointer transition-colors ${
                      isDraggingCover
                        ? "border-golddeep bg-amber-50"
                        : "border-borderdelicate hover:border-espresso"
                    }`}
                    title="Click or drag & drop cover image"
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt="Cover Preview"
                        fill
                        className="object-cover object-center"
                        unoptimized
                      />
                    ) : (
                      <div className="text-center p-2 text-mute">
                        <span className="material-symbols-outlined text-[24px] block mb-1">
                          image
                        </span>
                        <span className="text-[9px] uppercase tracking-wider block">
                          1:1 Cover
                        </span>
                      </div>
                    )}
                    {uploadingCover && (
                      <div className="absolute inset-0 bg-espresso/60 flex items-center justify-center text-white">
                        <span className="material-symbols-outlined text-[20px] animate-spin">
                          progress_activity
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Drag & Drop Zone + Upload Buttons */}
                  <div className="flex-grow flex flex-col justify-between gap-2.5 w-full">
                    <input
                      type="file"
                      ref={coverInputRef}
                      onChange={handleUploadCover}
                      accept="image/*"
                      className="hidden"
                    />

                    <div
                      onClick={() => !uploadingCover && coverInputRef.current?.click()}
                      className={`p-3 border border-dashed transition-all cursor-pointer flex items-center gap-3 ${
                        isDraggingCover
                          ? "border-golddeep bg-amber-50/90 text-espresso"
                          : "border-borderdelicate bg-surface/60 hover:bg-surface hover:border-espresso/60 text-mute"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[22px] text-golddeep shrink-0">
                        upload_file
                      </span>
                      <div className="text-left">
                        <span className="text-[11px] font-medium text-espresso block">
                          {isDraggingCover
                            ? "Drop image here to set as Cover Image"
                            : "Drag & drop cover image here, or click to browse"}
                        </span>
                        <span className="text-[10px] text-mute block">
                          Supports JPG, PNG, WEBP, AVIF (Max 15MB)
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col xs:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        disabled={uploadingCover}
                        className="w-full xs:w-auto py-2.5 px-4 bg-espresso text-alabaster hover:bg-golddeep text-[10px] uppercase tracking-[0.2em] font-medium transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 min-h-[42px]"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          cloud_upload
                        </span>
                        <span>{image ? "Replace Cover Image" : "Upload Cover Image (1:1)"}</span>
                      </button>

                      {image && (
                        <button
                          type="button"
                          onClick={() => setImage("")}
                          className="w-full xs:w-auto py-2.5 px-3 border border-red-300 text-red-700 hover:bg-red-50 text-[10px] uppercase tracking-wider font-medium cursor-pointer min-h-[42px]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* REST OF THE IMAGES SECTION (Gallery / Additional Views) */}
              <div
                onDragOver={handleGalleryDragOver}
                onDragLeave={handleGalleryDragLeave}
                onDrop={handleGalleryDrop}
                className={`p-3.5 sm:p-4 border transition-all space-y-3 ${
                  isDraggingGallery
                    ? "bg-amber-50/70 border-golddeep border-dashed ring-2 ring-golddeep/25"
                    : "bg-canvas border-borderdelicate/90"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-espresso block">
                      2. Additional Specimen Images (Gallery Views)
                    </span>
                    <span className="text-[11px] text-mute font-light block">
                      Angles, engravings, boxes, or details (1:1 Square).
                    </span>
                  </div>
                  <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-mono bg-surface border border-borderdelicate text-subdued shrink-0">
                    {images.length} {images.length === 1 ? "Image" : "Images"}
                  </span>
                </div>

                <input
                  type="file"
                  ref={galleryInputRef}
                  onChange={handleUploadGallery}
                  accept="image/*"
                  multiple
                  className="hidden"
                />

                {/* Gallery Drag & Drop Zone */}
                <div
                  onClick={() => !uploadingGallery && galleryInputRef.current?.click()}
                  className={`p-4 border border-dashed transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    isDraggingGallery
                      ? "border-golddeep bg-amber-50/90 text-espresso"
                      : "border-borderdelicate bg-surface/60 hover:bg-surface hover:border-espresso/60 text-mute"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[24px] text-golddeep shrink-0">
                      add_photo_alternate
                    </span>
                    <div className="text-center sm:text-left">
                      <span className="text-[11px] font-medium text-espresso block">
                        {isDraggingGallery
                          ? "Drop images here to add to Gallery"
                          : "Drag & drop multiple gallery images here, or click to select"}
                      </span>
                      <span className="text-[10px] text-mute block">
                        Upload detail angles, packaging, or close-ups at once
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      galleryInputRef.current?.click();
                    }}
                    disabled={uploadingGallery}
                    className="w-full sm:w-auto py-2 px-3.5 bg-surface border border-espresso text-espresso hover:bg-espresso hover:text-alabaster text-[10px] uppercase tracking-[0.18em] font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[38px] shrink-0"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      cloud_upload
                    </span>
                    <span>
                      {uploadingGallery ? "Uploading Views..." : "+ Browse Images"}
                    </span>
                  </button>
                </div>

                {/* Uploaded Gallery Grid */}
                {images.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 pt-2">
                    {images.map((imgUrl, index) => (
                      <div
                        key={index}
                        className="relative aspect-square bg-surface border border-borderdelicate group overflow-hidden shadow-2xs"
                      >
                        <Image
                          src={imgUrl}
                          alt={`Angle ${index + 1}`}
                          fill
                          className="object-cover object-center"
                          unoptimized
                        />
                        <div className="absolute top-1 left-1 bg-espresso/80 text-white text-[8px] px-1 py-0.5 font-mono">
                          #{index + 1}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(index)}
                          className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-6 h-6 min-h-[24px] min-w-[24px] flex items-center justify-center text-xs font-bold shadow-xs cursor-pointer opacity-90 group-hover:opacity-100"
                          title="Remove image"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 border border-dashed border-borderdelicate/60 bg-surface/40 text-center text-mute text-[10.5px]">
                    No additional images uploaded yet.
                  </div>
                )}
              </div>

              {/* Dimensions */}
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                  Dimensions
                </label>
                <input
                  type="text"
                  placeholder="e.g., 12 x 12 x 6 inches or 10 inch diameter"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  className="w-full bg-surface border border-borderdelicate p-2.5 text-[16px] sm:text-xs text-espresso focus:outline-none focus:border-espresso min-h-[40px]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                  Artisanal Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Details on foundry casting, silver electroplating bath, or lapidary work..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-surface border border-borderdelicate p-2.5 text-[16px] sm:text-xs text-espresso focus:outline-none focus:border-espresso min-h-[80px]"
                />
              </div>

              {/* Related Products / Variants */}
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-mute mb-1 font-medium">
                  Related Products / Variants ({relatedProducts.length} selected)
                </label>

                {relatedProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {relatedProducts.map((relId) => {
                      const matched = products.find(
                        (item) => item.id === relId || item.code === relId
                      );
                      return (
                        <span
                          key={relId}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-canvas border border-borderdelicate text-[11px] text-espresso"
                        >
                          <span className="font-medium">{matched?.code || relId}</span>
                          {matched?.price && (
                            <span className="text-mute text-[10px]">{matched.price}</span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setRelatedProducts((prev) =>
                                prev.filter((item) => item !== relId)
                              )
                            }
                            className="text-mute hover:text-red-700 ml-0.5 cursor-pointer font-bold"
                            aria-label={`Remove ${matched?.code || relId}`}
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRelatedDropdownOpen((prev) => !prev)}
                    className="w-full bg-surface border border-borderdelicate p-2.5 text-left text-xs text-espresso flex items-center justify-between cursor-pointer hover:border-espresso min-h-[40px]"
                  >
                    <span className="text-subdued">
                      {relatedProducts.length === 0
                        ? "Select related products or variants..."
                        : `${relatedProducts.length} product${relatedProducts.length > 1 ? "s" : ""} selected`}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-mute">
                      {relatedDropdownOpen ? "arrow_upward" : "arrow_downward"}
                    </span>
                  </button>

                  {relatedDropdownOpen && (
                    <div className="mt-1 border border-borderdelicate bg-surface shadow-md max-h-56 overflow-y-auto">
                      <div className="p-2 border-b border-borderdelicate sticky top-0 bg-surface z-10">
                        <input
                          type="text"
                          value={relatedSearch}
                          onChange={(e) => setRelatedSearch(e.target.value)}
                          placeholder="Search by code or category..."
                          className="w-full bg-alabaster border border-borderdelicate px-2.5 py-1.5 text-[16px] sm:text-xs text-espresso focus:outline-none focus:border-espresso"
                        />
                      </div>

                      <div className="divide-y divide-borderdelicate/50">
                        {products
                          .filter((candidate) => {
                            if (editingProduct && candidate.id === editingProduct.id) {
                              return false;
                            }
                            if (!relatedSearch.trim()) return true;
                            const q = relatedSearch.toLowerCase();
                            return (
                              candidate.code.toLowerCase().includes(q) ||
                              candidate.category.toLowerCase().includes(q)
                            );
                          })
                          .map((candidate) => {
                            const isSelected = relatedProducts.includes(candidate.id);
                            return (
                              <label
                                key={candidate.id}
                                className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-canvas/70 text-xs ${
                                  isSelected ? "bg-canvas" : ""
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() =>
                                    setRelatedProducts((prev) =>
                                      isSelected
                                        ? prev.filter((item) => item !== candidate.id)
                                        : [...prev, candidate.id]
                                    )
                                  }
                                  className="accent-espresso cursor-pointer"
                                />
                                <div className="relative w-8 h-8 bg-canvas border border-borderdelicate shrink-0 overflow-hidden">
                                  <Image
                                    src={candidate.image}
                                    alt={candidate.code}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-espresso truncate">
                                    {candidate.code}
                                  </div>
                                  <div className="text-[10px] text-mute truncate">
                                    {candidate.category} • {candidate.price}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Modal Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-borderdelicate sticky bottom-0 bg-alabaster z-20 mt-1">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-3 sm:py-2.5 border border-borderdelicate text-[11px] uppercase tracking-[0.18em] text-mute hover:text-espresso cursor-pointer min-h-[44px] flex items-center justify-center active:bg-canvas"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingCover || uploadingGallery}
                  className="w-full sm:w-auto px-7 py-3 sm:py-2.5 bg-espresso text-alabaster hover:bg-golddeep text-[11px] uppercase tracking-[0.2em] font-medium transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px]"
                >
                  {submitting && (
                    <span className="material-symbols-outlined text-[15px] animate-spin">
                      progress_activity
                    </span>
                  )}
                  <span>{editingProduct ? "Save Changes" : "Create Specimen"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 text-xs tracking-wide shadow-lg border flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-red-900 text-white border-red-700"
              : "bg-espresso text-alabaster border-borderdelicate/40"
          }`}
        >
          <span
            className={`material-symbols-outlined text-[16px] ${
              toast.type === "error" ? "text-red-200" : "text-emerald-400"
            }`}
          >
            {toast.type === "error" ? "error" : "check_circle"}
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
