import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import { Buffer } from "node:buffer";

import {
  startEsimCheckout,
  CheckoutError
} from "../../lib/esim-checkout.js";

import type {
  CheckoutInput
} from "../../lib/esim-checkout.js";

import {
  isCheckoutEnabled
} from "../../lib/revolut.js";

import { hasCheckoutAccess } from "../../lib/esim-test-access.js";

const MAX_BODY_SIZE = 8192;

async function readBody(
  req: IncomingMessage
): Promise<CheckoutInput> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk);

    size += buffer.length;

    if (size > MAX_BODY_SIZE) {
      throw new CheckoutError(
        "Request body too large",
        413
      );
    }

    chunks.push(buffer);
  }

  try {
    return JSON.parse(
      Buffer.concat(chunks).toString("utf8")
    ) as CheckoutInput;
  } catch {
    throw new CheckoutError("Invalid JSON body");
  }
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
      success: false,
      error: "Method not allowed"
    }));
  }

  if (!isCheckoutEnabled()) {
    res.statusCode = 503;

    return res.end(JSON.stringify({
      success: false,
      checkoutEnabled: false,
      error: "Online checkout is not yet available"
    }));
  }

  const contentType =
    req.headers["content-type"] ?? "";

  if (
    contentType.split(";")[0].trim().toLowerCase()
      !== "application/json"
  ) {
    res.statusCode = 415;

    return res.end(JSON.stringify({
      success: false,
      error: "Content-Type must be application/json"
    }));
  }

  try {
    
    if (!hasCheckoutAccess(req.headers["x-esim-test-key"])) {
  res.statusCode = 403;

  return res.end(JSON.stringify({
    success: false,
    error: "Checkout access denied"
  }));
}
    const input = await readBody(req);

    const result = await startEsimCheckout(input);

    res.statusCode = 200;

    return res.end(JSON.stringify({
      success: true,
      ...result
    }));

  } catch (error) {
    if (error instanceof CheckoutError) {
      res.statusCode = error.status;

      return res.end(JSON.stringify({
        success: false,
        error: error.message
      }));
    }

    console.error("Unexpected eSIM checkout error");

    res.statusCode = 500;

    return res.end(JSON.stringify({
      success: false,
      error: "Unable to create checkout"
    }));
  }
}

