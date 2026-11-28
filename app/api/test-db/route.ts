import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const result = await prisma.$queryRaw<
      Array<{
        version: string;
        databaseName: string;
      }>
    >`
      SELECT
        VERSION() AS version,
        DATABASE() AS databaseName
    `;

    return NextResponse.json({
      success: true,
      database: "connected",
      result,
    });
  } catch (error) {
    const details =
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
          }
        : String(error);

    console.error("Error en prueba de Prisma:", error);

    return NextResponse.json(
      {
        success: false,
        database: "error",
        details,
      },
      { status: 500 }
    );
  }
}