import process from "node:process";

import { getDb } from "./db.js";
import { getAccessToken } from "./celitech.js";
import type { EsimOrder } from "./esim-orders.js";

interface CelitechPurchaseResponse {
  purchase: {
    id: string;
    packageId: string;
  };
}

export interface FulfillmentResult {
  orderId: string;
  completed: boolean;
  status: string;
}

export async function fulfillEsimOrder(
  orderId: string
): Promise<FulfillmentResult> {
  if (
    process.env.ESIM_FULFILLMENT_ENABLED !== "true"
  ) {
    throw new Error("eSIM fulfillment is disabled");
  }

  const sql = getDb();

  const claimed = await sql`
    UPDATE public.esim_orders
    SET
      fulfillment_status = 'processing',
      updated_at = NOW(),
      last_error = NULL
    WHERE id = ${orderId}::uuid
      AND payment_status = 'paid'
      AND fulfillment_status = 'pending'
      AND celitech_purchase_id IS NULL
    RETURNING *
  `;

  if (claimed.length !== 1) {
    const current = await sql`
      SELECT fulfillment_status
      FROM public.esim_orders
      WHERE id = ${orderId}::uuid
      LIMIT 1
    `;

    const status = String(
      current[0]?.fulfillment_status ?? "not_found"
    );

    return {
      orderId,
      completed: status === "completed",
      status
    };
  }

  const order = claimed[0] as EsimOrder;

  try {
    const token = await getAccessToken();

    const startDate = new Date(order.start_date)
      .toISOString()
      .slice(0, 10);

    const endDate = new Date(order.end_date)
      .toISOString()
      .slice(0, 10);

    const response = await fetch(
      "https://api.celitech.net/v1/purchases/v2",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
          "Idempotency-Key":
            order.celitech_reference_id
        },
        body: JSON.stringify({
          destination: order.destination,
          dataLimitInGB: Number(order.data_limit_gb),
          startDate,
          endDate,
          quantity: 1,
          email: order.email,
          referenceId: order.celitech_reference_id,
          language: "en"
        }),
        signal: AbortSignal.timeout(20000)
      }
    );

    if (!response.ok) {
      throw new Error(
        `CELITECH purchase response: ${response.status}`
      );
    }

    const data =
      (await response.json()) as CelitechPurchaseResponse[];

    if (
      !Array.isArray(data) ||
      data.length !== 1 ||
      !data[0]?.purchase?.id
    ) {
      throw new Error("Invalid CELITECH purchase response");
    }

    const purchase = data[0].purchase;

    if (purchase.packageId !== order.package_id) {
      await sql`
        UPDATE public.esim_orders
        SET
          celitech_purchase_id = ${purchase.id},
          fulfillment_status = 'review_required',
          last_error = 'Purchased package mismatch',
          updated_at = NOW()
        WHERE id = ${order.id}::uuid
          AND fulfillment_status = 'processing'
      `;

      return {
        orderId: order.id,
        completed: false,
        status: "review_required"
      };
    }

    const updated = await sql`
      UPDATE public.esim_orders
      SET
        celitech_purchase_id = ${purchase.id},
        fulfillment_status = 'completed',
        fulfilled_at = NOW(),
        updated_at = NOW(),
        last_error = NULL
      WHERE id = ${order.id}::uuid
        AND fulfillment_status = 'processing'
      RETURNING id
    `;

    if (updated.length !== 1) {
      throw new Error("Unable to save CELITECH purchase");
    }

    return {
      orderId: order.id,
      completed: true,
      status: "completed"
    };

  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown fulfillment error";

    await sql`
      UPDATE public.esim_orders
      SET
        fulfillment_status = 'review_required',
        last_error = ${message.slice(0, 500)},
        updated_at = NOW()
      WHERE id = ${order.id}::uuid
        AND fulfillment_status = 'processing'
    `;

    return {
      orderId: order.id,
      completed: false,
      status: "review_required"
    };
  }
}
