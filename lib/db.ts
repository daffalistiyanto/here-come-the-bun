import { Pool, type QueryResultRow } from "pg";
import type { Product } from "./format";

interface ProductRow extends QueryResultRow {
  id: number;
  name: string;
  price: number;
  description: string;
  image_url: string;
  created_at: Date | string;
}

const INITIAL_PRODUCTS: ReadonlyArray<{
  name: string;
  price: number;
  description: string;
  imageUrl: string;
}> = [
  {
    name: "Classic Sea Salt Butter Bun",
    price: 18000,
    description:
      "Roti brioche mentega panggang hangat dengan kulit keemasan renyah dan taburan sea salt lembut.",
    imageUrl: "/images/classic-butter-bun.jpg",
  },
  {
    name: "Warm Cinnamon Brioche Roll",
    price: 24000,
    description:
      "Gulungan brioche kayu manis aromatik yang lembut berlapis gula palem dan glaze vanila segar.",
    imageUrl: "/images/cinnamon-brioche-roll.jpg",
  },
  {
    name: "Uji Matcha Custard Bun",
    price: 26000,
    description:
      "Bun lembut isi vla matcha ceremonial Jepang yang creamy dengan taburan bubuk matcha otentik.",
    imageUrl: "/images/matcha-custard-bun.jpg",
  },
  {
    name: "Brown Sugar Caramel Latte",
    price: 28000,
    description:
      "Espresso house-blend berpadu susu segar creamy dan karamel gula aren yang harum.",
    imageUrl: "/images/caramel-espresso-latte.jpg",
  },
  {
    name: "Toasted Sesame Sourdough Bun",
    price: 25000,
    description:
      "Roti sourdough bun panggang dengan taburan biji wijen sangrai, kulit renyah, dan tekstur lembut di dalam.",
    imageUrl: "/images/sesame-sourdough-bun.jpg",
  },
];

const globalForPg = globalThis as typeof globalThis & {
  __hctbPool?: Pool;
  __hctbInitPromise?: Promise<void>;
};

function getConnectionString(): string {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error(
      "Environment variable DATABASE_URL atau POSTGRES_URL belum dikonfigurasi."
    );
  }
  return connectionString;
}

function shouldUseSsl(connectionString: string): boolean {
  const lower = connectionString.toLowerCase();
  if (lower.includes("sslmode=disable")) return false;
  if (lower.includes("sslmode=require") || lower.includes("neon.tech")) return true;
  if (lower.includes("localhost") || lower.includes("127.0.0.1")) return false;
  return process.env.NODE_ENV === "production";
}

export function getPool(): Pool {
  if (!globalForPg.__hctbPool) {
    const connectionString = getConnectionString();
    globalForPg.__hctbPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalForPg.__hctbPool;
}

function mapRowToProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    description: row.description,
    imageUrl: row.image_url,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

/**
 * Menginisialisasi tabel `products` secara otomatis saat pertama kali diakses
 * dan mengisi 5 contoh menu awal hanya jika tabel masih kosong.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (globalForPg.__hctbInitPromise) {
    return globalForPg.__hctbInitPromise;
  }

  const initTask = (async () => {
    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      // Advisory lock mencegah duplicate seed saat terjadi cold start bersamaan
      await client.query("SELECT pg_advisory_xact_lock(241011700)");

      await client.query(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          price INTEGER NOT NULL CHECK (price > 0),
          description TEXT NOT NULL,
          image_url TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      const countResult = await client.query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM products;"
      );

      if (countResult.rows[0]?.count === 0) {
        for (const item of INITIAL_PRODUCTS) {
          await client.query(
            `INSERT INTO products (name, price, description, image_url)
             VALUES ($1, $2, $3, $4);`,
            [item.name, item.price, item.description, item.imageUrl]
          );
        }
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      globalForPg.__hctbInitPromise = undefined;
      throw error;
    } finally {
      client.release();
    }
  })();

  globalForPg.__hctbInitPromise = initTask;
  return initTask;
}

export async function getProducts(): Promise<Product[]> {
  await ensureDatabaseInitialized();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT id, name, price, description, image_url, created_at
     FROM products
     ORDER BY created_at DESC, id DESC;`
  );
  return result.rows.map(mapRowToProduct);
}

export async function createProduct(input: {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
}): Promise<Product> {
  await ensureDatabaseInitialized();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `INSERT INTO products (name, price, description, image_url)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, price, description, image_url, created_at;`,
    [input.name, input.price, input.description, input.imageUrl]
  );
  return mapRowToProduct(result.rows[0]);
}

export async function checkDatabaseHealth(): Promise<void> {
  const pool = getPool();
  await pool.query("SELECT 1;");
}
