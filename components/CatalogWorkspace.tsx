"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coffee,
  Croissant,
  ImagePlus,
  Leaf,
  Loader2,
  Plus,
  Sparkles,
  Store,
  Trash2,
  UtensilsCrossed,
  AlertCircle,
} from "lucide-react";
import {
  formatRupiah,
  MAX_IMAGE_SIZE_LABEL,
  validateJpgFile,
  type Product,
} from "@/lib/format";

interface CatalogWorkspaceProps {
  initialProducts: Product[];
  dbError?: string | null;
}

export default function CatalogWorkspace({
  initialProducts,
  dbError = null,
}: CatalogWorkspaceProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [spotlightOffset, setSpotlightOffset] = useState(0);

  // State formulir Tambah Produk
  const [name, setName] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [description, setDescription] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string>("");
  const [imageFileName, setImageFileName] = useState<string>("");
  const [imageFileSize, setImageFileSize] = useState<number>(0);

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const spotlightProducts = useMemo(() => {
    if (products.length <= 3) return products;
    const result: Product[] = [];
    for (let i = 0; i < 3; i++) {
      result.push(products[(spotlightOffset + i) % products.length]);
    }
    return result;
  }, [products, spotlightOffset]);

  const parsedPrice = useMemo(() => {
    const numeric = Number(priceInput.replace(/[^\d]/g, ""));
    return Number.isFinite(numeric) ? numeric : 0;
  }, [priceInput]);

  const handleShiftSpotlight = (direction: "prev" | "next") => {
    if (products.length <= 3) return;
    setSpotlightOffset((prev) => {
      if (direction === "next") return (prev + 1) % products.length;
      return (prev - 1 + products.length) % products.length;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    setFormSuccess(null);

    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateJpgFile(file);
    if (validationError) {
      setFormError(validationError);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result.startsWith("data:image/jpeg;base64,")) {
        setFormError("File harus berformat gambar JPG (.jpg / .jpeg) yang valid.");
        return;
      }
      setImageDataUrl(result);
      setImageFileName(file.name);
      setImageFileSize(file.size);
    };
    reader.onerror = () => {
      setFormError("Gagal membaca file gambar. Silakan coba pilih file lain.");
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImageDataUrl("");
    setImageFileName("");
    setImageFileSize(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedName = name.trim();
    const trimmedDesc = description.trim();

    if (trimmedName.length < 2) {
      setFormError("Nama produk wajib diisi minimal 2 karakter.");
      return;
    }
    if (!parsedPrice || parsedPrice <= 0) {
      setFormError("Harga produk wajib diisi dengan angka Rupiah lebih dari 0.");
      return;
    }
    if (trimmedDesc.length < 5) {
      setFormError("Deskripsi singkat produk wajib diisi minimal 5 karakter.");
      return;
    }
    if (!imageDataUrl) {
      setFormError("Silakan upload gambar produk berformat JPG (.jpg / .jpeg) terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          price: parsedPrice,
          description: trimmedDesc,
          imageUrl: imageDataUrl,
        }),
      });

      const data = (await response.json()) as { product?: Product; error?: string };

      if (!response.ok || !data.product) {
        setFormError(data.error || "Gagal menambahkan produk baru ke katalog.");
        return;
      }

      const createdProduct = data.product;
      setProducts((prev) => [createdProduct, ...prev]);
      setRecentIds((prev) => [createdProduct.id, ...prev]);
      setSpotlightOffset(0);

      setName("");
      setPriceInput("");
      setDescription("");
      handleClearImage();

      setFormSuccess(
        `Menu "${createdProduct.name}" (${formatRupiah(createdProduct.price)}) berhasil disimpan ke katalog.`
      );
      router.refresh();
    } catch {
      setFormError("Terjadi gangguan jaringan saat menyimpan produk. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-oat-100 text-espresso-900">
      {/* HERO & TOP NAVIGATION */}
      <header
        id="beranda"
        className="relative overflow-hidden bg-espresso-900 text-oat-50"
      >
        {/* Background Hero Photo + Dark Espresso Gradient Overlay */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-bakery.jpg"
            alt="Roti bun hangat dalam keranjang artisan Here Come The Bun"
            className="h-full w-full object-cover object-center md:object-right opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24150d] via-[#24150d]/88 to-[#24150d]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24150d]/80 via-transparent to-[#1b100a]/60" />
        </div>

        {/* Top Navbar */}
        <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-8">
          <a
            href="#beranda"
            className="font-serif text-xl sm:text-2xl tracking-tight text-oat-50"
          >
            Here Come <span className="italic text-oat-300">The Bun</span>
          </a>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-oat-200/90">
            <a href="#beranda" className="hover:text-oat-50 transition-colors">
              Beranda
            </a>
            <a href="#favorit" className="hover:text-oat-50 transition-colors">
              Favorit
            </a>
            <a href="#katalog" className="hover:text-oat-50 transition-colors">
              Katalog
            </a>
            <a href="#tambah-produk" className="hover:text-oat-50 transition-colors">
              Tambah Produk
            </a>
          </div>

          <a
            href="#tambah-produk"
            className="inline-flex items-center gap-2 rounded-full bg-oat-100 px-4 py-2 text-xs sm:text-sm font-semibold text-espresso-900 shadow-sm hover:bg-white transition-colors"
          >
            <span>Tambah Menu</span>
            <Plus className="h-4 w-4" />
          </a>
        </nav>

        {/* Hero Main Content */}
        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14">
          <div className="max-w-xl">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-oat-300">
              CAFÉ &amp; ARTISAN BAKERY
            </p>
            <h1 className="mt-4 font-serif text-5xl sm:text-6xl lg:text-7xl font-medium leading-[1.03] tracking-tight text-oat-50">
              Here Come
              <span className="block pl-6 sm:pl-12 italic text-oat-200">
                The Bun
              </span>
            </h1>

            <div className="my-6 h-px w-10 bg-oat-300/60" />

            <p className="font-serif italic text-lg sm:text-xl text-oat-200/95 leading-relaxed">
              Artisan buns. Specialty coffee.
              <br />
              Hangat dipanggang untuk kenyamanan setiap hari.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 rounded-full bg-oat-100 px-6 py-3 text-sm font-semibold text-espresso-900 shadow-md hover:bg-white transition-colors"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#tambah-produk"
                className="inline-flex items-center gap-2 rounded-full border border-oat-200/45 bg-espresso-950/35 px-6 py-3 text-sm font-medium text-oat-100 backdrop-blur-xs hover:bg-espresso-800/70 transition-colors"
              >
                <span>Tambah Produk</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* 4-COLUMN CATEGORY / FEATURE STRIP */}
      <section className="border-b border-oat-200 bg-oat-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-4 sm:divide-x divide-oat-200 px-4 sm:px-8">
          <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
            <Coffee className="h-6 w-6 stroke-[1.5] text-espresso-700" />
            <span className="text-xs sm:text-sm font-medium text-espresso-900">
              Specialty Coffee
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
            <Croissant className="h-6 w-6 stroke-[1.5] text-espresso-700" />
            <span className="text-xs sm:text-sm font-medium text-espresso-900">
              Artisan Buns
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
            <UtensilsCrossed className="h-6 w-6 stroke-[1.5] text-espresso-700" />
            <span className="text-xs sm:text-sm font-medium text-espresso-900">
              Fresh Pastries
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
            <Leaf className="h-6 w-6 stroke-[1.5] text-espresso-700" />
            <span className="text-xs sm:text-sm font-medium text-espresso-900">
              Bahan Alami Pilihan
            </span>
          </div>
        </div>
      </section>

      {/* DATABASE STATUS WARNING IF UNCONFIGURED */}
      {dbError ? (
        <div className="mx-auto mt-6 w-full max-w-6xl px-6 sm:px-8">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">Koneksi Database Belum Terhubung</p>
              <p className="mt-0.5 text-amber-900/85">{dbError}</p>
            </div>
          </div>
        </div>
      ) : null}

      {/* EDITORIAL SPOTLIGHT SECTION (ARCHED PHOTO + BAKERY FAVORITES) */}
      <section id="favorit" className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Arched Café Corner Image */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm overflow-hidden rounded-t-[999px] rounded-b-2xl border border-oat-200 bg-espresso-900 shadow-lg">
              <img
                src="/images/cafe-corner.jpg"
                alt="Sudut hangat kafe Here Come The Bun dengan kopi dan cahaya pagi"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>

          {/* Right Column: Menu Favorit */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-cocoa-600">
                  OUR SPECIALS
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
                  Bakery{" "}
                  <span className="font-accent italic text-4xl sm:text-5xl font-semibold text-caramel-500">
                    Favorites
                  </span>
                </h2>
              </div>

              {products.length > 3 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShiftSpotlight("prev")}
                    aria-label="Menu sebelumnya"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-oat-300 bg-oat-50 text-espresso-900 hover:bg-oat-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShiftSpotlight("next")}
                    aria-label="Menu berikutnya"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-oat-300 bg-oat-50 text-espresso-900 hover:bg-oat-200 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>

            {spotlightProducts.length > 0 ? (
              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {spotlightProducts.map((item) => (
                  <a
                    key={`spotlight-${item.id}`}
                    href="#katalog"
                    className="group rounded-2xl border border-oat-200 bg-oat-50 p-3 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-oat-200">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-3 line-clamp-1 font-serif text-base font-semibold text-espresso-900">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-caramel-600">
                      {formatRupiah(item.price)}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <div className="mt-7 rounded-2xl border border-dashed border-oat-300 bg-oat-50/70 p-6 text-sm text-cocoa-600">
                Belum ada menu favorit yang ditampilkan. Tambahkan produk melalui formulir di bawah.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* THE CAFÉ EXPERIENCE BANNER */}
      <section className="mx-auto w-full max-w-6xl px-6 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-espresso-900 text-oat-50 shadow-lg">
          <div className="absolute inset-0">
            <img
              src="/images/cafe-latte.jpg"
              alt="Secangkir latte art hangat di meja kayu gelap"
              className="h-full w-full object-cover object-center md:object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#24150d] via-[#24150d]/85 to-transparent" />
          </div>

          <div className="relative z-10 max-w-lg px-7 py-10 sm:px-12 sm:py-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-oat-300">
              THE CAFÉ EXPERIENCE
            </p>
            <div className="my-3 h-px w-8 bg-oat-300/60" />
            <h2 className="font-serif italic text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight text-oat-50">
              Good Bakes,
              <br />
              Better Days.
            </h2>
            <p className="mt-3 text-sm text-oat-200/85 leading-relaxed">
              Setiap bun dipanggang dalam batch kecil untuk menjaga tekstur lembut dan aroma mentega yang kaya.
            </p>
          </div>
        </div>
      </section>

      {/* FULL PRODUCT CATALOG GRID */}
      <section id="katalog" className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-cocoa-600">
              KATALOG PRODUK UMKM
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
              Pilihan Menu{" "}
              <span className="font-accent italic text-4xl sm:text-5xl text-caramel-500">
                Here Come The Bun
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-oat-300 bg-oat-50 px-4 py-1.5 text-xs font-semibold text-espresso-800">
              <Store className="h-3.5 w-3.5 text-caramel-500" />
              {products.length} Menu Tersedia
            </span>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-oat-300 bg-oat-50 px-6 py-12 text-center">
            <Croissant className="mx-auto h-8 w-8 text-caramel-500" />
            <p className="mt-3 font-serif text-xl font-medium text-espresso-900">
              Katalog Masih Kosong
            </p>
            <p className="mt-1 text-sm text-cocoa-600">
              Gunakan formulir Tambah Produk di bawah untuk menambahkan menu pertama.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const isNew = recentIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-oat-200 bg-oat-50 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-oat-200">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {isNew ? (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-espresso-900/90 px-3 py-1 text-[11px] font-semibold text-oat-50 shadow-sm">
                        <Sparkles className="h-3 w-3 text-amber-300" />
                        Baru Ditambahkan
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-xl font-semibold leading-snug text-espresso-900">
                          {product.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-oat-200/80 px-3 py-1 text-xs font-bold text-espresso-900">
                          {formatRupiah(product.price)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-cocoa-600">
                        {product.description}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FORM TAMBAH PRODUK */}
      <section
        id="tambah-produk"
        className="border-t border-oat-200 bg-oat-200/45 py-16"
      >
        <div className="mx-auto max-w-6xl px-6 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-cocoa-600">
              KELOLA KATALOG UMKM
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-espresso-900">
              Tambah{" "}
              <span className="font-accent italic text-4xl sm:text-5xl text-caramel-500">
                Produk Baru
              </span>
            </h2>
            <p className="mt-2 text-sm text-cocoa-600 leading-relaxed">
              Tambahkan varian roti bun atau kopi terbaru. Gambar JPG dikonversi langsung menjadi Data URL persisten di Postgres sehingga aman di deployment serverless.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Form Column */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 space-y-5 rounded-3xl border border-oat-200 bg-oat-50 p-6 sm:p-8 shadow-sm"
            >
              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{formError}</span>
                </div>
              ) : null}

              {formSuccess ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{formSuccess}</span>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="product-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-espresso-800"
                >
                  Nama Produk <span className="text-caramel-600">*</span>
                </label>
                <input
                  id="product-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Pistachio Brioche Bun"
                  className="mt-2 w-full rounded-xl border border-oat-300 bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-cocoa-600/50 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="product-price"
                    className="block text-xs font-semibold uppercase tracking-wider text-espresso-800"
                  >
                    Harga (Rupiah) <span className="text-caramel-600">*</span>
                  </label>
                  {parsedPrice > 0 ? (
                    <span className="text-xs font-semibold text-caramel-600">
                      Preview: {formatRupiah(parsedPrice)}
                    </span>
                  ) : null}
                </div>
                <div className="relative mt-2">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-cocoa-600">
                    Rp
                  </span>
                  <input
                    id="product-price"
                    name="price"
                    type="number"
                    min={100}
                    step={500}
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="18000"
                    className="w-full rounded-xl border border-oat-300 bg-white py-2.5 pl-11 pr-4 text-sm text-espresso-900 placeholder:text-cocoa-600/50 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="product-description"
                    className="block text-xs font-semibold uppercase tracking-wider text-espresso-800"
                  >
                    Deskripsi Singkat <span className="text-caramel-600">*</span>
                  </label>
                  <span className="text-[11px] text-cocoa-600">
                    {description.length}/400
                  </span>
                </div>
                <textarea
                  id="product-description"
                  name="description"
                  required
                  rows={3}
                  maxLength={400}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan cita rasa, isian, atau tekstur roti/kopi secara singkat..."
                  className="mt-2 w-full rounded-xl border border-oat-300 bg-white px-4 py-2.5 text-sm text-espresso-900 placeholder:text-cocoa-600/50 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="product-image"
                  className="block text-xs font-semibold uppercase tracking-wider text-espresso-800"
                >
                  Upload Gambar JPG (.jpg / .jpeg){" "}
                  <span className="text-caramel-600">*</span>
                </label>

                <div className="mt-2 rounded-2xl border border-dashed border-oat-300 bg-white/80 p-4 transition-colors hover:border-caramel-500">
                  <input
                    ref={fileInputRef}
                    id="product-image"
                    name="image"
                    type="file"
                    accept=".jpg,.jpeg,image/jpeg"
                    onChange={handleFileChange}
                    className="sr-only"
                  />

                  {imageDataUrl ? (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={imageDataUrl}
                          alt="Preview gambar terpilih"
                          className="h-14 w-14 shrink-0 rounded-xl object-cover border border-oat-200"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-espresso-900">
                            {imageFileName}
                          </p>
                          <p className="text-xs text-cocoa-600">
                            JPEG • {(imageFileSize / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="inline-flex items-center gap-1.5 rounded-full border border-oat-300 px-3 py-1.5 text-xs font-medium text-cocoa-700 hover:bg-oat-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Ganti
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="product-image"
                      className="flex cursor-pointer flex-col items-center justify-center py-4 text-center"
                    >
                      <ImagePlus className="h-7 w-7 text-caramel-500" />
                      <span className="mt-2 text-sm font-medium text-espresso-900">
                        Klik untuk memilih foto produk JPG
                      </span>
                      <span className="mt-1 text-xs text-cocoa-600">
                        Hanya format .jpg / .jpeg • Maksimal {MAX_IMAGE_SIZE_LABEL}
                      </span>
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso-900 px-6 py-3.5 text-sm font-semibold text-oat-50 shadow-sm transition-colors hover:bg-espresso-800 disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan ke Katalog...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Simpan Produk ke Katalog</span>
                  </>
                )}
              </button>
            </form>

            {/* Live Card Preview Column */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div className="rounded-3xl border border-oat-200 bg-oat-50 p-6 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-cocoa-600">
                  PRATINJAU KARTU KATALOG
                </p>
                <p className="mt-1 text-xs text-cocoa-600">
                  Tampilan foto dan informasi sebelum produk ditambahkan.
                </p>

                <div className="mt-5 overflow-hidden rounded-2xl border border-oat-200 bg-white shadow-xs">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-oat-200/70">
                    {imageDataUrl ? (
                      <img
                        src={imageDataUrl}
                        alt="Pratinjau produk baru"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-6 text-center text-cocoa-600/75">
                        <ImagePlus className="h-8 w-8 text-oat-300" />
                        <span className="mt-2 text-xs">
                          Preview gambar .jpg akan muncul di sini
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-xl font-semibold text-espresso-900">
                        {name.trim() || "Nama Produk Baru"}
                      </h3>
                      <span className="shrink-0 rounded-full bg-oat-200/80 px-3 py-1 text-xs font-bold text-espresso-900">
                        {parsedPrice > 0 ? formatRupiah(parsedPrice) : "Rp18.000"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-cocoa-600">
                      {description.trim() ||
                        "Deskripsi singkat produk bakery atau kopi akan tampil rapi di sini."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto bg-espresso-950 text-oat-200">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-serif text-2xl text-oat-50">
                Here Come <span className="italic text-oat-300">The Bun</span>
              </p>
              <p className="mt-2 max-w-md text-xs sm:text-sm text-oat-300/80 leading-relaxed">
                UMKM Bakery &amp; Specialty Coffee — Menyajikan roti bun hangat dan seduhan kopi berkualitas setiap hari.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-oat-300">
              <a href="#beranda" className="hover:text-oat-50 transition-colors">
                Beranda
              </a>
              <a href="#katalog" className="hover:text-oat-50 transition-colors">
                Katalog
              </a>
              <a href="#tambah-produk" className="hover:text-oat-50 transition-colors">
                Tambah Produk
              </a>
              <a
                href="/health"
                target="_blank"
                rel="noreferrer"
                className="hover:text-oat-50 transition-colors"
              >
                Health Check
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-oat-200/15 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-oat-300/85">
            <p className="font-medium text-oat-100">
              Dibuat oleh Daffa Listiyanto, NIM 241011700418
            </p>
            <p>&copy; {new Date().getFullYear()} Here Come The Bun. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
