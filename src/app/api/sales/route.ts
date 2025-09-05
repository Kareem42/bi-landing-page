import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";

// Guard clause for environment variable
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET(request: NextRequest) {
  try {
    // Guard clause for pool initialization
    if (!pool) {
      throw new Error("Database pool is not initialized");
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    let query = "SELECT * FROM sales";
    const params: any[] = [];

    if (startDate && endDate) {
      query += " WHERE date BETWEEN $1 AND $2";
      params.push(startDate, endDate);
    }

    query += " ORDER BY date ASC";

    const result = await pool.query(query, params);

    // Guard clause for query result
    if (!result || !result.rows) {
      throw new Error("Invalid query result from database");
    }

    const salesData = result.rows;
    const total = salesData.reduce((sum: number, s: any) => sum + s.amount, 0);

    return NextResponse.json({ data: salesData, total });
  } catch (err) {
    console.error("Database query failed:", err);
    return NextResponse.json(
      {
        error: "Failed to fetch sales data",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
