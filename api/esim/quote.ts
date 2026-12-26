import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import {
  getEsimQuote,
  QuoteError
} from "../../lib/esim-quote.js";
import { hasCheckoutAccess } from "../../lib/esim-test-access.js";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;

    return res.end(JSON.stringify({
      success: false,
      error: "Method not allowed"
    }));
  }

  try {
    const requestUrl = new URL(
      req.url ?? "/",
      "https://safejourney.club"
    );

    const packageId =
      requestUrl.searchParams.get("packageId") ?? "";

    const destination =
      requestUrl.searchParams.get("destination") ?? "";

    const startDate =
      requestUrl.searchParams.get("startDate") ?? "";

    const endDate =
      requestUrl.searchParams.get("endDate") ?? "";

    if (
      !packageId ||
      !destination ||
      !startDate ||
      !endDate
    ) {
      res.statusCode = 400;

      return res.end(JSON.stringify({
        success: false,
        error: "Missing required quote parameters"
      }));
    }

    const quote = await getEsimQuote({
      packageId,
      destination,
      startDate,
      endDate
    });

    res.statusCode = 200;

    return res.end(JSON.stringify({
      success: true,
      quote,
      checkoutEnabled: hasCheckoutAccess(
  req.headers["x-esim-test-key"]
)
    }));

  } catch (error) {
    if (error instanceof QuoteError) {
      res.statusCode = 400;

      return res.end(JSON.stringify({
        success: false,
        error: error.message
      }));
    }

    console.error("eSIM quote:", error);

    res.statusCode = 502;

    return res.end(JSON.stringify({
      success: false,
      error: "Unable to verify selected eSIM plan"
    }));
  }
}
