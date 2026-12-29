import type { IncomingMessage, ServerResponse } from "node:http";
import { neon } from "@neondatabase/serverless";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.statusCode = 405;

    return res.end(JSON.stringify({
      error: "Method not allowed"
    }));
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    res.statusCode = 500;

    return res.end(JSON.stringify({
      connected: false,
      error: "Database not configured"
    }));
  }

  try {
    const sql = neon(databaseUrl);

    const result = await sql`
      SELECT
        to_regclass('public.esim_orders') IS NOT NULL
        AS table_exists
    `;

    const tableExists = result[0]?.table_exists === true;

    res.statusCode = tableExists ? 200 : 503;

    return res.end(JSON.stringify({
      connected: true,
      provider: "Neon PostgreSQL",
      table: "esim_orders",
      tableExists,
      checkoutEnabled: process.env.ESIM_CHECKOUT_ENABLED === "true"
    }));

  } catch {
    res.statusCode = 500;

    return res.end(JSON.stringify({
      connected: false,
      error: "Database connection failed"
    }));
  }
}
