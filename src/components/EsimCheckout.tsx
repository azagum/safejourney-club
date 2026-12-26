import { useEffect, useRef, useState } from "react";

interface CheckoutPlan {
  id: string;
  destination: string;
  dataLimitInGB: number;
  minDays: number;
  maxDays: number;
  retailPriceInCents: number;
  currency: string;
}

interface EsimCheckoutProps {
  plan: CheckoutPlan;
}

interface Quote {
  packageId: string;
  destination: string;
  startDate: string;
  endDate: string;
  amountCents: number;
  currency: string;
}

interface QuoteResponse {
  success: boolean;
  quote?: Quote;
  checkoutEnabled?: boolean;
  error?: string;
}

interface CheckoutResponse {
  success: boolean;
  orderId?: string;
  checkoutUrl?: string;
  amountCents?: number;
  currency?: string;
  error?: string;
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(value.getUTCDate() + days);

  return value.toISOString().slice(0, 10);
}

function countDays(start: string, end: string): number {
  return Math.round(
    (Date.parse(end) - Date.parse(start)) / 86400000
  ) + 1;
}

export default function EsimCheckout({
  plan,
}: EsimCheckoutProps) {
  const today = new Date().toISOString().slice(0, 10);

  const maxStart = new Date();
  maxStart.setUTCFullYear(maxStart.getUTCFullYear() + 1);

  const maxStartDate = maxStart.toISOString().slice(0, 10);

  const minDays = Math.max(1, plan.minDays);
  const maxDays = plan.maxDays;

  const exactDuration = minDays === maxDays;

  const [startDate, setStartDate] = useState(today);

  const [endDate, setEndDate] = useState(
    addDays(today, maxDays - 1)
  );

  const [email, setEmail] = useState("");
  const [compatible, setCompatible] = useState(false);

  const [quote, setQuote] = useState<Quote | null>(null);
  const [checkoutEnabled, setCheckoutEnabled] =
    useState(false);

  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const submitLock = useRef(false);

  const [testAccessKey] = useState(() => {
    if (window.location.hash !== "#esim-test") {
      return "";
    }

    return window.prompt("Enter private checkout access key") ?? "";
  });

  const days = countDays(startDate, endDate);

  const validDates =
    startDate >= today &&
    startDate <= maxStartDate &&
    Number.isInteger(days) &&
    days >= minDays &&
    days <= maxDays;

  const validEmail =
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const currentQuote =
    quote &&
    quote.packageId === plan.id &&
    quote.destination === plan.destination &&
    quote.startDate === startDate &&
    quote.endDate === endDate
      ? quote
      : null;

  const amountCents =
    currentQuote?.amountCents ??
    plan.retailPriceInCents;

  const currency =
    currentQuote?.currency ??
    plan.currency ??
    "USD";

  const validPrice =
    Number.isSafeInteger(amountCents) &&
    amountCents > 0 &&
    currency === "USD";

  const ready =
    validDates &&
    validEmail &&
    compatible &&
    validPrice &&
    currentQuote !== null &&
    !quoteLoading &&
    !quoteError;

  const price = validPrice
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
      }).format(amountCents / 100)
    : "Price unavailable";

  useEffect(() => {
    const controller = new AbortController();

    setQuote(null);
    setCheckoutEnabled(false);
    setQuoteError("");
    setCheckoutError("");

    if (!validDates) {
      setQuoteLoading(false);
      return;
    }

    setQuoteLoading(true);

    async function loadQuote() {
      try {
        const params = new URLSearchParams({
          packageId: plan.id,
          destination: plan.destination,
          startDate,
          endDate,
        });

        const response = await fetch(
          `/api/esim/quote?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
            headers: testAccessKey
              ? { "x-esim-test-key": testAccessKey }
              : {},
          }
        );

        const data =
          (await response.json()) as QuoteResponse;

        if (
          !response.ok ||
          !data.success ||
          !data.quote
        ) {
          throw new Error(
            data.error || "Unable to verify eSIM price."
          );
        }

        const result = data.quote;

        if (
          result.packageId !== plan.id ||
          result.destination !== plan.destination ||
          result.startDate !== startDate ||
          result.endDate !== endDate ||
          !Number.isSafeInteger(result.amountCents) ||
          result.amountCents <= 0 ||
          result.currency !== "USD"
        ) {
          throw new Error("Invalid price confirmation.");
        }

        if (!controller.signal.aborted) {
          setQuote(result);
          setCheckoutEnabled(
            data.checkoutEnabled === true
          );
        }

      } catch (error) {
        if (!controller.signal.aborted) {
          setQuoteError(
            error instanceof Error
              ? error.message
              : "Unable to verify eSIM price."
          );
        }

      } finally {
        if (!controller.signal.aborted) {
          setQuoteLoading(false);
        }
      }
    }

    const timer = window.setTimeout(loadQuote, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };

  }, [
    plan.id,
    plan.destination,
    startDate,
    endDate,
    validDates,
    testAccessKey,
  ]);

  function changeStartDate(value: string) {
    if (!value || submitting) return;

    setStartDate(value);
    setEndDate(addDays(value, maxDays - 1));
  }

  async function startCheckout() {
    if (
      !ready ||
      !checkoutEnabled ||
      !currentQuote ||
      submitLock.current
    ) {
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setCheckoutError("");

    try {
      const payload = {
        packageId: plan.id,
        destination: plan.destination,
        startDate,
        endDate,
        email: email.trim(),
        expectedAmountCents: currentQuote.amountCents,
        compatible: true,
      };

      const fingerprint = JSON.stringify(payload);

      const storageKey =
        "safejourney-esim-checkout-request";

      const saved = sessionStorage.getItem(storageKey);

      let requestId: string;

      if (saved) {
        const previous = JSON.parse(saved) as {
          requestId: string;
          fingerprint: string;
        };

        if (previous.fingerprint !== fingerprint) {
          throw new Error(
            "A previous checkout is still pending. " +
            "Restore your original travel details or " +
            "contact support before starting another order."
          );
        }

        requestId = previous.requestId;

      } else {
        requestId = crypto.randomUUID();

        sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            requestId,
            fingerprint,
          })
        );
      }

      const response = await fetch(
        "/api/esim/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(testAccessKey
              ? { "x-esim-test-key": testAccessKey }
              : {}),
          },
          body: JSON.stringify({
            ...payload,
            requestId,
          }),
          signal: AbortSignal.timeout(30000),
        }
      );

      const data =
        (await response.json()) as CheckoutResponse;

      if (
        !response.ok ||
        !data.success ||
        !data.checkoutUrl ||
        !data.orderId
      ) {
        throw new Error(
          data.error || "Unable to start checkout."
        );
      }

      if (
        data.amountCents !== currentQuote.amountCents ||
        data.currency !== currentQuote.currency
      ) {
        throw new Error("Checkout amount mismatch.");
      }

      const checkoutUrl = new URL(data.checkoutUrl);

      if (
        checkoutUrl.protocol !== "https:" ||
        checkoutUrl.hostname !== "checkout.revolut.com"
      ) {
        throw new Error("Invalid payment checkout URL.");
      }

      window.location.assign(checkoutUrl.href);

    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to start checkout."
      );

      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="sje-checkout">
      <h3>Your travel details</h3>

      <div className="sje-checkout-dates">
        <label className="sje-field">
          <span>Start date</span>

          <input
            type="date"
            value={startDate}
            min={today}
            max={maxStartDate}
            disabled={submitting}
            onChange={(event) =>
              changeStartDate(event.target.value)
            }
            required
          />
        </label>

        <label className="sje-field">
          <span>End date</span>

          <input
            type="date"
            value={endDate}
            min={addDays(startDate, minDays - 1)}
            max={addDays(startDate, maxDays - 1)}
            readOnly={exactDuration}
            disabled={submitting}
            onChange={(event) =>
              setEndDate(event.target.value)
            }
            required
          />
        </label>
      </div>

      <div
        className={
          validDates
            ? "sje-checkout-valid"
            : "sje-checkout-error"
        }
        aria-live="polite"
      >
        {validDates
          ? `✓ ${days} ${days === 1 ? "day" : "days"} — within selected plan`
          : `Please select a period of ${minDays}–${maxDays} days.`}
      </div>

      <label className="sje-field">
        <span>Email address</span>

        <input
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          disabled={submitting}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          required
        />
      </label>

      <p className="sje-checkout-note">
        Your eSIM QR code and installation instructions
        will be sent to this email after purchase.
      </p>

      <label className="sje-checkout-checkbox">
        <input
          type="checkbox"
          checked={compatible}
          disabled={submitting}
          onChange={(event) =>
            setCompatible(event.target.checked)
          }
        />

        <span>
          My device is unlocked and eSIM-compatible.
        </span>
      </label>

      <div className="sje-checkout-total">
        <span>Total</span>
        <strong>
          {quoteLoading ? "Checking price..." : price}
        </strong>
      </div>

      {quoteError && (
        <div
          className="sje-checkout-error"
          role="alert"
        >
          {quoteError}
        </div>
      )}

      {checkoutError && (
        <div
          className="sje-checkout-error"
          role="alert"
        >
          {checkoutError}
        </div>
      )}

      <button
        type="button"
        className="sje-button"
        disabled={
          !ready ||
          !checkoutEnabled ||
          submitting
        }
        onClick={startCheckout}
      >
        {submitting
          ? "Opening secure checkout..."
          : quoteLoading
            ? "Checking price..."
            : !ready
              ? "Complete your travel details"
              : !checkoutEnabled
                ? "Checkout coming soon"
                : `Pay ${price}`}
      </button>

      <p className="sje-checkout-note">
        {checkoutEnabled
          ? "Secure payment powered by Revolut."
          : "Online purchasing is not yet available. No payment will be taken."}
      </p>
    </div>
  );
}