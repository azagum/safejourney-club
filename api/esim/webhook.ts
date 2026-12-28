import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import {
  createHmac,
  timingSafeEqual
} from "node:crypto";

import { Buffer } from "node:buffer";
import process from "node:process";
import { confirmEsimPayment } from "../../lib/esim-payment.js";
import { fulfillEsimOrder } from "../../lib/esim-fulfillment.js";
import {
  findEsimOrderByRevolutId,
  findEsimOrderById,
  saveRevolutOrder
} from "../../lib/esim-orders.js";
import { getRevolutOrder } from "../../lib/revolut.js";
const MAX_BODY_SIZE = 65536;
const TIMESTAMP_TOLERANCE = 5 * 60 * 1000;

function verifySignature(
  rawBody: Buffer,
  timestamp: string,
  signature: string,
  secret: string
): boolean {
  if (!/^\d{13}$/.test(timestamp)) {
    return false;
  }

  const requestTime = Number(timestamp);

  if (
    Math.abs(Date.now() - requestTime) >
    TIMESTAMP_TOLERANCE
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`v1.${timestamp}.`)
    .update(rawBody)
    .digest();

  return signature.split(",").some((value) => {
    const match = /^v1=([a-f0-9]{64})$/i.exec(
      value.trim()
    );

    if (!match) {
      return false;
    }

    const received = Buffer.from(match[1], "hex");

    return (
      received.length === expected.length &&
      timingSafeEqual(received, expected)
    );
  });
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.statusCode = 405;

    return res.end(JSON.stringify({
      error: "Method not allowed"
    }));
  }

  const secret =
    process.env.REVOLUT_WEBHOOK_SECRET;

  if (!secret) {
    res.statusCode = 503;

    return res.end(JSON.stringify({
      error: "Webhook not configured"
    }));
  }

  const timestamp =
    req.headers["revolut-request-timestamp"];

  const signature =
    req.headers["revolut-signature"];

  if (
    typeof timestamp !== "string" ||
    typeof signature !== "string"
  ) {
    res.statusCode = 401;

    return res.end(JSON.stringify({
      error: "Missing webhook signature"
    }));
  }

  try {
    const chunks: Buffer[] = [];
    let size = 0;

    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk)
        ? chunk
        : Buffer.from(chunk);

      size += buffer.length;

      if (size > MAX_BODY_SIZE) {
        res.statusCode = 413;

        return res.end(JSON.stringify({
          error: "Request body too large"
        }));
      }

      chunks.push(buffer);
    }

    const rawBody = Buffer.concat(chunks);

    if (
      !verifySignature(
        rawBody,
        timestamp,
        signature,
        secret
      )
    ) {
      res.statusCode = 401;

      return res.end(JSON.stringify({
        error: "Invalid webhook signature"
      }));
    }

    const event = JSON.parse(rawBody.toString("utf8"));

if (event.event !== "ORDER_COMPLETED") {
  res.statusCode = 200;

  return res.end(JSON.stringify({
    received: true
  }));
}

if (typeof event.order_id !== "string") {
  res.statusCode = 400;

  return res.end(JSON.stringify({
    error: "Invalid order ID"
  }));
}
const localOrder = await findEsimOrderByRevolutId(
  event.order_id
);

if (!localOrder) {
  const remoteOrder = await getRevolutOrder(
    event.order_id
  );

  const reference =
    remoteOrder.merchant_order_data?.reference;

  const recoveredOrder =
    typeof reference === "string"
      ? await findEsimOrderById(reference)
      : null;

  if (
    !recoveredOrder ||
    remoteOrder.id !== event.order_id ||
    remoteOrder.amount !== recoveredOrder.amount_cents ||
    remoteOrder.currency !== recoveredOrder.currency ||
    remoteOrder.state !== "completed" ||
    remoteOrder.outstanding_amount !== 0 ||
    remoteOrder.refunded_amount !== 0 ||
    recoveredOrder.payment_status !== "pending" ||
    (
      recoveredOrder.revolut_order_id !== null &&
      recoveredOrder.revolut_order_id !== remoteOrder.id
    ) ||
    !remoteOrder.checkout_url
  ) {
    console.warn(
      "Revolut order requires manual reconciliation"
    );

    res.statusCode = 503;

    return res.end(JSON.stringify({
      error: "Order requires reconciliation"
    }));
  }

  const checkoutUrl = new URL(
    remoteOrder.checkout_url
  );

  if (
    checkoutUrl.protocol !== "https:" ||
    checkoutUrl.hostname !== "checkout.revolut.com"
  ) {
    res.statusCode = 503;

    return res.end(JSON.stringify({
      error: "Invalid recovered checkout URL"
    }));
  }

  await saveRevolutOrder(
    recoveredOrder.id,
    remoteOrder.id,
    remoteOrder.checkout_url
  );
}
const payment = await confirmEsimPayment(
  event.order_id
);

if (!payment.paid) {
  res.statusCode = 503;

  return res.end(JSON.stringify({
    error: "Payment not confirmed"
  }));
}

const fulfillment = await fulfillEsimOrder(
  payment.orderId
);

if (!fulfillment.completed) {
  res.statusCode = 503;

  return res.end(JSON.stringify({
    error: "Fulfillment requires verification"
  }));
}

res.statusCode = 200;

return res.end(JSON.stringify({
  received: true
}));

  } catch {
    console.error("Revolut webhook processing error");

    res.statusCode = 500;

    return res.end(JSON.stringify({
      error: "Webhook processing failed"
    }));
  }
}
