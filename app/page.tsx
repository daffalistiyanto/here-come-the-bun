import CatalogWorkspace from "@/components/CatalogWorkspace";
import { getProducts } from "@/lib/db";
import type { Product } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Product[] = [];
  let dbError: string | null = null;

  try {
    products = await getProducts();
  } catch (error) {
    console.error("HomePage getProducts error:", error);
    dbError =
      error instanceof Error && error.message.includes("DATABASE_URL")
        ? "Variabel lingkungan DATABASE_URL / POSTGRES_URL belum diatur. Hubungkan Neon Postgres untuk mengaktifkan katalog."
        : "Tidak dapat terhubung ke database Postgres. Periksa koneksi DATABASE_URL atau endpoint /health.";
  }

  return <CatalogWorkspace initialProducts={products} dbError={dbError} />;
}
