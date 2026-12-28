import { getDb } from "./db.js";
import type { EsimQuote } from "./esim-quote.js";

export interface EsimOrder {
  id: string;
  checkout_request_id: string;
  package_id: string;
  destination: string;
  data_limit_gb: string | number;
  start_date: string;
  end_date: string;
  email: string;
  amount_cents: number;
  currency: string;
  payment_status: string;
  fulfillment_status: string;
  revolut_order_id: string | null;
  revolut_checkout_url: string | null;
  celitech_reference_id: string;
}

export async function findEsimOrder(
  requestId: string
): Promise<EsimOrder | null> {
  const sql = getDb();

  const rows = await sql`
    SELECT *
    FROM public.esim_orders
    WHERE checkout_request_id = ${requestId}::uuid
    LIMIT 1
  `;

  return (rows[0] as EsimOrder | undefined) ?? null;
}

export async function createEsimOrder(
  requestId: string,
  email: string,
  quote: EsimQuote
): Promise<{
  order: EsimOrder;
  created: boolean;
}> {
  const sql = getDb();

  const rows = await sql`
    INSERT INTO public.esim_orders (
      checkout_request_id,
      package_id,
      destination,
      data_limit_gb,
      start_date,
      end_date,
      email,
      amount_cents,
      currency
    )
    VALUES (
      ${requestId}::uuid,
      ${quote.packageId},
      ${quote.destination},
      ${quote.dataLimitInGB},
      ${quote.startDate}::date,
      ${quote.endDate}::date,
      ${email},
      ${quote.amountCents},
      ${quote.currency}
    )
    ON CONFLICT (checkout_request_id)
    DO NOTHING
    RETURNING *
  `;

  if (rows.length > 0) {
    return {
      order: rows[0] as EsimOrder,
      created: true
    };
  }

  const existingOrder = await findEsimOrder(requestId);

  if (!existingOrder) {
    throw new Error("Unable to retrieve existing order");
  }

  return {
    order: existingOrder,
    created: false
  };
}

export async function saveRevolutOrder(
  orderId: string,
  revolutOrderId: string,
  checkoutUrl: string
): Promise<void> {
  const sql = getDb();

  const rows = await sql`
    UPDATE public.esim_orders
    SET
      revolut_order_id = ${revolutOrderId},
      revolut_checkout_url = ${checkoutUrl},
      updated_at = NOW()
    WHERE id = ${orderId}::uuid
      AND payment_status = 'pending'
      AND (
        revolut_order_id IS NULL
        OR revolut_order_id = ${revolutOrderId}
      )
    RETURNING id
  `;

  if (rows.length !== 1) {
    throw new Error("Unable to save Revolut order");
  }
}

export async function saveOrderError(
  orderId: string,
  message: string
): Promise<void> {
  const sql = getDb();

  await sql`
    UPDATE public.esim_orders
    SET
      last_error = ${message.slice(0, 500)},
      updated_at = NOW()
    WHERE id = ${orderId}::uuid
  `;
}
export async function findEsimOrderByRevolutId(
  revolutOrderId: string
): Promise<EsimOrder | null> {
  const sql = getDb();

  const rows = await sql`
    SELECT *
    FROM public.esim_orders
    WHERE revolut_order_id = ${revolutOrderId}
    LIMIT 1
  `;

  return (rows[0] as EsimOrder | undefined) ?? null;
}
export async function findEsimOrderById(
  orderId: string
): Promise<EsimOrder | null> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(orderId)
  ) {
    return null;
  }

  const sql = getDb();

  const rows = await sql`
    SELECT *
    FROM public.esim_orders
    WHERE id = ${orderId}::uuid
    LIMIT 1
  `;

  return (rows[0] as EsimOrder | undefined) ?? null;
}