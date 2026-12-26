import { getDb } from "./db.js";
import { getRevolutOrder } from "./revolut.js";
import type { EsimOrder } from "./esim-orders.js";

export interface PaymentResult {
  orderId: string;
  paid: boolean;
  alreadyPaid: boolean;
}

export async function confirmEsimPayment(
  revolutOrderId: string
): Promise<PaymentResult> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(revolutOrderId)) {
    throw new Error("Invalid Revolut order ID");
  }

  const sql = getDb();

  const rows = await sql`
    SELECT *
    FROM public.esim_orders
    WHERE revolut_order_id = ${revolutOrderId}
    LIMIT 1
  `;

  const order = rows[0] as EsimOrder | undefined;

  if (!order) {
    throw new Error("Local order not found");
  }

  const payment = await getRevolutOrder(
    revolutOrderId
  );

  if (
    payment.id !== order.revolut_order_id ||
    payment.amount !== order.amount_cents ||
    payment.currency !== order.currency
  ) {
    throw new Error("Payment details mismatch");
  }

  if (
    payment.merchant_order_data?.reference !== order.id
  ) {
    throw new Error("Merchant order reference mismatch");
  }

  if (payment.state !== "completed") {
    return {
      orderId: order.id,
      paid: false,
      alreadyPaid: false
    };
  }

  if (payment.outstanding_amount !== 0) {
    throw new Error(
      "Payment has an outstanding or unverified amount"
    );
  }

  if (payment.refunded_amount !== 0) {
    throw new Error(
      "Payment has a refunded or unverified amount"
    );
  }

  if (order.payment_status === "paid") {
    return {
      orderId: order.id,
      paid: true,
      alreadyPaid: true
    };
  }

  if (order.payment_status !== "pending") {
    throw new Error("Unexpected local payment status");
  }

  const updated = await sql`
    UPDATE public.esim_orders
    SET
      payment_status = 'paid',
      paid_at = COALESCE(paid_at, NOW()),
      updated_at = NOW(),
      last_error = NULL
    WHERE id = ${order.id}::uuid
      AND payment_status = 'pending'
      AND revolut_order_id = ${revolutOrderId}
      AND amount_cents = ${payment.amount}
      AND currency = ${payment.currency}
    RETURNING id
  `;

  if (updated.length === 1) {
    return {
      orderId: order.id,
      paid: true,
      alreadyPaid: false
    };
  }

  const current = await sql`
    SELECT payment_status
    FROM public.esim_orders
    WHERE id = ${order.id}::uuid
    LIMIT 1
  `;

  if (current[0]?.payment_status === "paid") {
    return {
      orderId: order.id,
      paid: true,
      alreadyPaid: true
    };
  }

  throw new Error("Unable to confirm payment");
}
