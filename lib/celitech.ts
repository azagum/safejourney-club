import process from "node:process";
import { Buffer } from "node:buffer";
export type CelitechPackage = {
  id: string;
  destination: string;
  destinationISO2: string;
  dataLimitInGB: number;
  minDays: number;
  maxDays: number;
  priceInCents: number;
};

export type PackagesResponse = {
  packages: CelitechPackage[];
  afterCursor: string | null;
};

type TokenResponse = {
  access_token?: string;
  expires_in?: number;
};

let cachedToken = "";
let tokenExpiresAt = 0;

export function getRetailPrice(
  priceInCents: number
): number {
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

  const retailPrice = priceInCents + markup;

  if (!Number.isSafeInteger(retailPrice)) {
    throw new Error("Invalid retail price");
  }

  return retailPrice;
}

export async function getAccessToken(): Promise<string> {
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
