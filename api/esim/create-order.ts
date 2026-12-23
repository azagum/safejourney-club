import type { IncomingMessage, ServerResponse } from "node:http";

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

  const secretKey = process.env.REVOLUT_SECRET_KEY;

  if (!secretKey) {
    res.statusCode = 500;
    return res.end(JSON.stringify({
      connected: false,
      error: "Revolut credentials not configured"
    }));
  }

  try {
    const response = await fetch(
      "https://merchant.revolut.com/api/orders?limit=1",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Revolut-Api-Version": "2026-10-06",
          Accept: "application/json"
        },
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!response.ok) {
      res.statusCode = 502;
      return res.end(JSON.stringify({
        connected: false,
        provider: "Revolut",
        providerStatus: response.status
      }));
    }

    res.statusCode = 200;

    return res.end(JSON.stringify({
      connected: true,
      provider: "Revolut",
      environment: "production",
      checkoutEnabled: false
    }));

  } catch {
    res.statusCode = 500;

    return res.end(JSON.stringify({
      connected: false,
      error: "Revolut connection failed"
    }));
  }
}
