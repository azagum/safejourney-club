import {
  getAccessToken,
  getRetailPrice
} from "./celitech.js";

import type {
  CelitechPackage,
  PackagesResponse
} from "./celitech.js";

export type EsimQuoteInput = {
  packageId: string;
  destination: string;
  startDate: string;
  endDate: string;
};

export type EsimQuote = {
  packageId: string;
  destination: string;
  dataLimitInGB: number;
  startDate: string;
  endDate: string;
  days: number;
  amountCents: number;
  currency: "USD";
};

export class QuoteError extends Error {}

function parseDate(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new QuoteError("Invalid date format");
  }

  const timestamp = Date.parse(
    `${value}T00:00:00Z`
  );

  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== value
  ) {
    throw new QuoteError("Invalid date");
  }

  return timestamp;
}

export async function getEsimQuote(
  input: EsimQuoteInput
): Promise<EsimQuote> {
  const packageId = input.packageId.trim();

  const destination =
    input.destination.trim().toUpperCase();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(packageId)
  ) {
    throw new QuoteError("Invalid package ID");
  }

  if (!/^[A-Z0-9_-]{2,40}$/.test(destination)) {
    throw new QuoteError("Invalid destination");
  }

  const start = parseDate(input.startDate);
  const end = parseDate(input.endDate);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const maxStart = new Date(today);
  maxStart.setUTCFullYear(
    maxStart.getUTCFullYear() + 1
  );

  const days = (end - start) / 86400000 + 1;

  if (
    start < today.getTime() ||
    start > maxStart.getTime() ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 90
  ) {
    throw new QuoteError("Invalid travel dates");
  }

  const token = await getAccessToken();

  let cursor: string | null = null;
  let selectedPackage: CelitechPackage | undefined;

  const seenCursors = new Set<string>();

  do {
    const apiUrl = new URL(
      "https://api.celitech.net/v1/packages"
    );

    apiUrl.searchParams.set(
      "destination", destination
    );

    apiUrl.searchParams.set(
      "startDate", input.startDate
    );

    apiUrl.searchParams.set(
      "endDate", input.endDate
    );

    apiUrl.searchParams.set("limit", "160");
    apiUrl.searchParams.set("includeUnlimited", "true");

    if (cursor) {
      apiUrl.searchParams.set(
        "afterCursor", cursor
      );
    }

    const response = await fetch(apiUrl.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(
        `CELITECH quote failed: ${response.status}`
      );
    }

    const data =
      (await response.json()) as PackagesResponse;

    if (!Array.isArray(data.packages)) {
      throw new Error("Invalid packages response");
    }

    selectedPackage = data.packages.find(
      (item) =>
        item.id === packageId &&
        item.destination.toUpperCase() === destination
    );

    if (selectedPackage) {
      break;
    }

    cursor = data.afterCursor || null;

    if (cursor) {
      if (
        seenCursors.has(cursor) ||
        seenCursors.size >= 20
      ) {
        throw new Error("Invalid package pagination");
      }

      seenCursors.add(cursor);
    }

  } while (cursor);

  if (!selectedPackage) {
    throw new QuoteError(
      "Selected plan is no longer available for these dates"
    );
  }

  const minDays = Math.max(
    1, selectedPackage.minDays
  );

  if (
    days < minDays ||
    days > selectedPackage.maxDays
  ) {
    throw new QuoteError(
      "Travel dates do not match selected plan"
    );
  }

  return {
    packageId: selectedPackage.id,
    destination: selectedPackage.destination,
    dataLimitInGB: selectedPackage.dataLimitInGB,
    startDate: input.startDate,
    endDate: input.endDate,
    days,
    amountCents: getRetailPrice(
      selectedPackage.priceInCents
    ),
    currency: "USD"
  };
}
