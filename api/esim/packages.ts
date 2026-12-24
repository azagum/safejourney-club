import type { IncomingMessage, ServerResponse } from "node:http";

import {
  getAccessToken,
  getRetailPrice
} from "../../lib/celitech.js";

import type {
  PackagesResponse
} from "../../lib/celitech.js";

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

  try {
    const requestUrl = new URL(
      req.url ?? "/",
      "https://safejourney.club"
    );

    const destination = (
      requestUrl.searchParams.get("destination") ?? "IRL"
    ).trim().toUpperCase();

    if (!/^[A-Z0-9_-]{2,40}$/.test(destination)) {
      res.statusCode = 400;
      return res.end(JSON.stringify({
        error: "Invalid destination"
      }));
    }

    const token = await getAccessToken();

    const apiUrl = new URL(
      "https://api.celitech.net/v1/packages"
    );

    apiUrl.searchParams.set("destination", destination);
    apiUrl.searchParams.set("limit", "160");
    apiUrl.searchParams.set("includeUnlimited", "true");

    const afterCursor =
      requestUrl.searchParams.get("afterCursor");

    if (afterCursor) {
      apiUrl.searchParams.set("afterCursor", afterCursor);
    }

    const response = await fetch(apiUrl.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      res.statusCode = 502;
      return res.end(JSON.stringify({
        error: "CELITECH packages request failed",
        providerStatus: response.status
      }));
    }

    const data = (await response.json()) as PackagesResponse;

    if (!Array.isArray(data.packages)) {
      throw new Error("Invalid packages response");
    }

    const packages = data.packages.map((item) => ({
      id: item.id,
      destination: item.destination,
      destinationISO2: item.destinationISO2,
      dataLimitInGB: item.dataLimitInGB,
      minDays: item.minDays,
      maxDays: item.maxDays,
      retailPriceInCents: getRetailPrice(item.priceInCents),
      currency: "USD"
    }));

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300"
    );

    res.statusCode = 200;

    return res.end(JSON.stringify({
      success: true,
      provider: "CELITECH",
      destination,
      count: packages.length,
      packages,
      afterCursor: data.afterCursor ?? null
    }));

  } catch (error) {
    console.error("CELITECH packages:", error);

    res.statusCode = 500;

    return res.end(JSON.stringify({
      success: false,
      error: "Unable to retrieve eSIM packages"
    }));
  }
}

