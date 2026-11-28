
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

  const clientId = process.env.CELITECH_CLIENT_ID;
  const clientSecret = process.env.CELITECH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    res.statusCode = 500;
    return res.end(JSON.stringify({
      error: "CELITECH credentials not configured"
    }));
  }

  try {
    const credentials = Buffer.from(
      `${clientId}:${clientSecret}`
    ).toString("base64");

    const response = await fetch(
      "https://auth.celitech.net/oauth2/token",
      {
        method: "POST",
        headers: {
          "Authorization": `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          grant_type: "client_credentials"
        }),
        signal: AbortSignal.timeout(10000)
      }
    );

    if (!response.ok) {
      res.statusCode = 502;
      return res.end(JSON.stringify({
        connected: false,
        providerStatus: response.status
      }));
    }

    const data = (await response.json()) as {
  access_token?: string;
  expires_in?: number;
};

    res.statusCode = data.access_token ? 200 : 502;
    return res.end(JSON.stringify({
      connected: Boolean(data.access_token),
      provider: "CELITECH",
      expiresIn: data.expires_in ?? null
    }));

  } catch {
    res.statusCode = 500;
    return res.end(JSON.stringify({
      connected: false,
      error: "CELITECH connection failed"
    }));
  }
}
