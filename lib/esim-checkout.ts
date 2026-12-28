import process from "node:process";
import { getCheckoutMode } from "./esim-test-access.js";
import {
  getEsimQuote,
  QuoteError
} from "./esim-quote.js";

import {
  findEsimOrder,
  createEsimOrder,
  saveRevolutOrder,
  saveOrderError
} from "./esim-orders.js";

import type { EsimOrder } from "./esim-orders.js";

import {
  isCheckoutEnabled,
  createRevolutOrder
} from "./revolut.js";

export interface CheckoutInput {
  requestId: string;
  packageId: string;
  destination: string;
  startDate: string;
  endDate: string;
  email: string;
  expectedAmountCents: number;
  compatible: boolean;
}

export interface CheckoutResult {
  orderId: string;
  checkoutUrl: string;
  amountCents: number;
  currency: string;
}

export class CheckoutError extends Error {
  public readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "CheckoutError";
    this.status = status;
  }
}

function validateInput(input: CheckoutInput): void {
  if (!input || typeof input !== "object") {
    throw new CheckoutError("Invalid checkout request");
  }

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (
    typeof input.requestId !== "string" ||
    !uuidPattern.test(input.requestId)
  ) {
    throw new CheckoutError("Invalid request ID");
  }

  if (
    typeof input.packageId !== "string" ||
    !uuidPattern.test(input.packageId)
  ) {
    throw new CheckoutError("Invalid package ID");
  }

  if (
    typeof input.destination !== "string" ||
    !/^[A-Z0-9_-]{2,40}$/i.test(input.destination)
  ) {
    throw new CheckoutError("Invalid destination");
  }

  if (
    typeof input.startDate !== "string" ||
    typeof input.endDate !== "string"
  ) {
    throw new CheckoutError("Invalid travel dates");
  }

  if (
    typeof input.email !== "string" ||
    input.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
  ) {
    throw new CheckoutError("Invalid email address");
  }

  if (input.compatible !== true) {
    throw new CheckoutError(
      "Device compatibility must be confirmed"
    );
  }

  if (
    !Number.isSafeInteger(input.expectedAmountCents) ||
    input.expectedAmountCents <= 0
  ) {
    throw new CheckoutError("Invalid expected amount");
  }
}

function existingCheckout(
  order: EsimOrder,
  input: CheckoutInput
): CheckoutResult {
  const sameRequest =
    order.package_id === input.packageId &&
    order.destination === input.destination &&
    new Date(order.start_date).toISOString().slice(0, 10) ===
      input.startDate &&
    new Date(order.end_date).toISOString().slice(0, 10) ===
      input.endDate &&
    order.email === input.email &&
    order.amount_cents === input.expectedAmountCents &&
    order.currency === "USD";

  if (!sameRequest) {
    throw new CheckoutError(
      "Request ID already used with different details",
      409
    );
  }

  if (order.payment_status !== "pending") {
    throw new CheckoutError(
      "Order is no longer pending",
      409
    );
  }

  if (
    !order.revolut_order_id ||
    !order.revolut_checkout_url
  ) {
    throw new CheckoutError(
      "Order is being processed or requires verification",
      409
    );
  }

  return {
    orderId: order.id,
    checkoutUrl: order.revolut_checkout_url,
    amountCents: order.amount_cents,
    currency: order.currency
  };
}

export async function startEsimCheckout(
  input: CheckoutInput
): Promise<CheckoutResult> {
  if (!isCheckoutEnabled()) {
    throw new CheckoutError(
      "Online checkout is not yet available",
      503
    );
  }
  if (
    getCheckoutMode() !== "private" ||
    process.env.ESIM_FULFILLMENT_ENABLED !== "true"
  ) {
    throw new CheckoutError(
      "Private test checkout is unavailable",
      503
    );
  }
  validateInput(input);

  const normalizedInput: CheckoutInput = {
    ...input,
    requestId: input.requestId.toLowerCase(),
    packageId: input.packageId.toLowerCase(),
    destination: input.destination.toUpperCase(),
    email: input.email.trim()
  };

  const existing = await findEsimOrder(
    normalizedInput.requestId
  );

  if (existing) {
    return existingCheckout(
      existing,
      normalizedInput
    );
  }

  const quote = await getEsimQuote({
    packageId: normalizedInput.packageId,
    destination: normalizedInput.destination,
    startDate: normalizedInput.startDate,
    endDate: normalizedInput.endDate
  }).catch((error: unknown) => {
    if (error instanceof QuoteError) {
      throw new CheckoutError(error.message);
    }

    throw error;
  });

  if (
    quote.amountCents !==
    normalizedInput.expectedAmountCents
  ) {
    throw new CheckoutError(
      "Price has changed. Please refresh your selection.",
      409
    );
  }
  if (
    quote.destination !== "IRL" ||
    quote.dataLimitInGB !== 1 ||
    quote.days !== 30 ||
    quote.amountCents !== 450 ||
    quote.currency !== "USD"
  ) {
    throw new CheckoutError(
      "Only the Ireland 1 GB test package is available",
      403
    );
  }
  const { order, created } = await createEsimOrder(
    normalizedInput.requestId,
    normalizedInput.email,
    quote
  );

  if (!created) {
    return existingCheckout(
      order,
      normalizedInput
    );
  }

  const dataDescription = `${quote.dataLimitInGB} GB`;

  try {
    const revolutOrder = await createRevolutOrder({
      orderId: order.id,
      amountCents: quote.amountCents,
      currency: quote.currency,
      email: normalizedInput.email,
      description:
        `Safe Journey eSIM - ${quote.destination} - ` +
        `${dataDescription} - ${quote.days} days`
    });

    if (!revolutOrder.checkout_url) {
      throw new Error("Missing checkout URL");
    }

    await saveRevolutOrder(
      order.id,
      revolutOrder.id,
      revolutOrder.checkout_url
    );

    return {
      orderId: order.id,
      checkoutUrl: revolutOrder.checkout_url,
      amountCents: quote.amountCents,
      currency: quote.currency
    };

  } catch {
    try {
      await saveOrderError(
        order.id,
        "Payment order creation requires verification"
      );
    } catch {
      console.error(
        "Unable to record checkout error:",
        order.id
      );
    }

    throw new CheckoutError(
      "Unable to complete checkout. Order requires verification.",
      503
    );
  }
}
