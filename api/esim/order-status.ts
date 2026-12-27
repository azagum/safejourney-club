import type { IncomingMessage, ServerResponse } from "node:http";
import { Buffer } from "node:buffer";
import { getDb } from "../../lib/db.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  function send(status: number, body: object) {
    res.statusCode = status;
    return res.end(JSON.stringify(body));
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(405, { success: false });
  }
  if ((req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase() !== "application/json") return send(415, { success: false });
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += b.length;
      if (size > 2048) return send(413, { success: false });
      chunks.push(b);
    }
    let body: { orderId?: unknown; requestId?: unknown };
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { return send(400, { success: false }); }
    if (!body || typeof body.orderId !== "string" || typeof body.requestId !== "string" || !uuid.test(body.orderId) || !uuid.test(body.requestId)) return send(400, { success: false });
    const sql = getDb();
    const rows = await sql`SELECT payment_status, fulfillment_status FROM public.esim_orders WHERE id = ${body.orderId}::uuid AND checkout_request_id = ${body.requestId}::uuid LIMIT 1`;
    if (rows.length !== 1) return send(404, { success: false });
    return send(200, { success: true, paymentStatus: rows[0].payment_status, fulfillmentStatus: rows[0].fulfillment_status });
  } catch {
    return send(500, { success: false });
  }
}