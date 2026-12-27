import process from "node:process";

const REVOLUT_API_URL =
  "https://merchant.revolut.com/api";

const REVOLUT_API_VERSION = "2026-10-06";

export interface RevolutOrder {
  id: string;
  state: string;
  amount: number;
  currency: string;
  checkout_url?: string;
  outstanding_amount?: number;
  refunded_amount?: number;
  merchant_order_data?: {
    reference?: string;
  };
}

export function isCheckoutEnabled(): boolean {
  return process.env.ESIM_CHECKOUT_ENABLED === "true";
}

export class RevolutApiError extends Error {
  public readonly status: number;

  constructor(status: number) {
    super(`Revolut API error: ${status}`);
    this.name = "RevolutApiError";
    this.status = status;
  }
}

export async function revolutRequest<T>(
  path: string,
  method: "GET" | "POST" = "GET",
  body?: Record<string, unknown>
): Promise<T> {
  if (method === "POST" && !isCheckoutEnabled()) {
    throw new Error("eSIM checkout is disabled");
  }

  const secretKey = process.env.REVOLUT_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Revolut credentials not configured");
  }

  const response = await fetch(
    `${REVOLUT_API_URL}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Revolut-Api-Version": REVOLUT_API_VERSION,
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new RevolutApiError(response.status);
  }

  return (await response.json()) as T;
}

export async function getRevolutOrder(
  orderId: string
): Promise<RevolutOrder> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(orderId)
  ) {
    throw new Error("Invalid Revolut order ID");
  }

  return revolutRequest<RevolutOrder>(
    `/orders/${orderId}`
  );
}
export interface CreateRevolutOrderInput {
  orderId: string;
  amountCents: number;
  currency: string;
  email: string;
  description: string;
}

export async function createRevolutOrder(
  input: CreateRevolutOrderInput
): Promise<RevolutOrder> {
  if (!isCheckoutEnabled()) {
    throw new Error("eSIM checkout is disabled");
  }

  if (
    !Number.isSafeInteger(input.amountCents) ||
    input.amountCents <= 0
  ) {
    throw new Error("Invalid payment amount");
  }

  if (input.currency !== "USD") {
    throw new Error("Unsupported payment currency");
  }

  const order = await revolutRequest<RevolutOrder>(
    "/orders",
    "POST",
    {
      amount: input.amountCents,
      currency: input.currency,
      description: input.description,
      redirect_url: `https://safejourney.club/esim/order?order=${encodeURIComponent(input.orderId)}`,
      capture_mode: "automatic",
      customer: {
        email: input.email
      },
      merchant_order_data: {
        reference: input.orderId
      }
    }
  );

  if (
    !order.id ||
    !order.checkout_url ||
    order.amount !== input.amountCents ||
    order.currency !== input.currency ||
    order.state !== "pending"
  ) {
    throw new Error("Unexpected Revolut order response");
  }

  const checkoutUrl = new URL(order.checkout_url);

  if (
    checkoutUrl.protocol !== "https:" ||
    checkoutUrl.hostname !== "checkout.revolut.com"
  ) {
    throw new Error("Invalid Revolut checkout URL");
  }

  return order;
}

export async function findRevolutOrdersByReference(
  orderId: string
): Promise<RevolutOrder[]> {
  const params = new URLSearchParams({
    merchant_order_data_reference: orderId,
    limit: "10"
  });

  const result = await revolutRequest<{
    orders: RevolutOrder[];
  }>(
    `/orders?${params.toString()}`
  );

  if (!Array.isArray(result.orders)) {
    throw new Error("Invalid Revolut orders response");
  }

  return result.orders;
}
