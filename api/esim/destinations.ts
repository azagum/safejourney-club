
import type { IncomingMessage, ServerResponse } from "node:http";

type TokenResponse = {
  access_token?: string;
  expires_in?: number;
};

type CelitechDestination = {
  name: string;
  destination: string;
  destinationISO2: string;
  supportedCountries: string[];
};

type DestinationsResponse = {
  destinations: CelitechDestination[];
};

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
    res.setHeader("Allow", "GET");
    res.statusCode = 405;

    return res.end(JSON.stringify({
      success: false,
      error: "Method not allowed"
    }));
  }

  try {
    const token = await getAccessToken();

    const response = await fetch(
      "https://api.celitech.net/v1/destinations",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        },
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!response.ok) {
      res.statusCode = 502;

      return res.end(JSON.stringify({
        success: false,
        error: "CELITECH destinations request failed",
        providerStatus: response.status
      }));
    }

    const data = (await response.json()) as DestinationsResponse;

    if (!Array.isArray(data.destinations)) {
      throw new Error("Invalid destinations response");
    }

    const destinations = data.destinations
      .map((item) => ({
        name: item.name,
        code: item.destination,
        iso2: item.destinationISO2,
        supportedCountries: item.supportedCountries ?? [],
        isRegional: (item.supportedCountries?.length ?? 0) > 1
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600"
    );

    res.statusCode = 200;

    return res.end(JSON.stringify({
      success: true,
      provider: "CELITECH",
      count: destinations.length,
      destinations
    }));

  } catch (error) {
    console.error("CELITECH destinations:", error);

    res.statusCode = 500;

    return res.end(JSON.stringify({
      success: false,
      error: "Unable to retrieve eSIM destinations"
    }));
  }
}
