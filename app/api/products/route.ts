import { NextResponse } from "next/server";
import { createProduct, getProducts } from "@/lib/db";
import { validateJpegDataUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Gagal memuat katalog produk dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      price?: unknown;
      description?: unknown;
      imageUrl?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const rawPrice =
      typeof body.price === "number"
        ? body.price
        : typeof body.price === "string"
        ? Number(body.price)
        : NaN;
    const price = Math.round(rawPrice);
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Nama produk wajib diisi (2–100 karakter)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price <= 0 || price > 100_000_000) {
      return NextResponse.json(
        { error: "Harga produk harus berupa angka positif yang valid dalam Rupiah." },
        { status: 400 }
      );
    }

    if (!description || description.length < 5 || description.length > 400) {
      return NextResponse.json(
        { error: "Deskripsi singkat produk wajib diisi (5–400 karakter)." },
        { status: 400 }
      );
    }

    const imageValidation = validateJpegDataUrl(imageUrl);
    if (!imageValidation.valid) {
      return NextResponse.json({ error: imageValidation.error }, { status: 400 });
    }

    const product = await createProduct({
      name,
      price,
      description,
      imageUrl,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan produk ke database." },
      { status: 500 }
    );
  }
}
