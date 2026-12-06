
import type { IncomingMessage, ServerResponse } from "node:http";

type TokenResponse = {
  access_token?: string;
  expires_in?: number;
};

type CelitechPackage = {
  id: string;
  destination: string;
  destinationISO2: string;
  dataLimitInGB: number;
  minDays: number;
  maxDays: number;
  priceInCents: number;
};

type PackagesResponse = {
  packages: CelitechPackage[];
  afterCursor: string | null;
};
function getRetailPrice(priceInCents: number): number {
  const markupPercent = Number(
    process.env.ESIM_MARKUP_PERCENT ?? "10"
  );

  const minMarkupCents = Number(
    process.env.ESIM_MIN_MARKUP_CENTS ?? "50"
  );

  if (
    !Number.isSafeInteger(priceInCents) ||
    priceInCents <= 0 ||
    !Number.isFinite(markupPercent) ||
    markupPercent < 0 ||
    !Number.isSafeInteger(minMarkupCents) ||
    minMarkupCents < 0
  ) {
    throw new Error("Invalid pricing configuration");
  }

  const markup = Math.max(
    Math.ceil(priceInCents * markupPercent / 100),
    minMarkupCents
  );

  return priceInCents + markup;
}
let cachedToken = "";
let tokenExpiresAt = 0;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const clientId = process.env.CELITECH_CLIENT_ID;
  const clientSecret = process.env.CELITECH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("CELITECH credentials not configured");
  }

  const credentials = Buffer.from(
    `${clientId}:${clientSecret}`
  ).toString("base64");

  const response = await fetch(
    "https://auth.celitech.net/oauth2/token",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        grant_type: "client_credentials"
      }),
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new Error(`Authentication failed: ${response.status}`);
  }

  const data = (await response.json()) as TokenResponse;

  if (!data.access_token) {
    throw new Error("Access token not received");
  }

  cachedToken = data.access_token;

  tokenExpiresAt =
    Date.now() +
    Math.max(0, (data.expires_in ?? 0) - 60) * 1000;

  return cachedToken;
}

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
