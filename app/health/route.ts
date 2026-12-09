import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await checkDatabaseHealth();
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        service: "Here Come The Bun",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message.includes("DATABASE_URL")
          ? error.message
          : "Gagal terhubung ke database Postgres."
        : "Gagal terhubung ke database Postgres.";

    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
