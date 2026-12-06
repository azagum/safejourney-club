
import { useState } from "react";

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

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(value.getUTCDate() + days);

  return value.toISOString().slice(0, 10);
}

function countDays(start: string, end: string): number {
  return Math.round(
    (Date.parse(end) - Date.parse(start)) / 86400000
  );
}

export default function EsimCheckout({
  plan,
}: EsimCheckoutProps) {
  const today = localDate(new Date());

  const maxStart = new Date();
  maxStart.setFullYear(maxStart.getFullYear() + 1);

  const minDays = Math.max(1, plan.minDays);
  const maxDays = plan.maxDays;

  const exactDuration = minDays === maxDays;

  const [startDate, setStartDate] = useState(today);

  const [endDate, setEndDate] = useState(
    addDays(today, maxDays)
  );

  const [email, setEmail] = useState("");
  const [compatible, setCompatible] = useState(false);

  const days = countDays(startDate, endDate);

  const validDates =
    startDate >= today &&
    startDate <= localDate(maxStart) &&
    Number.isInteger(days) &&
    days >= minDays &&
    days <= maxDays;

  const validEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const validPrice =
    Number.isSafeInteger(plan.retailPriceInCents) &&
    plan.retailPriceInCents > 0;

  const ready =
    validDates &&
    validEmail &&
    compatible &&
    validPrice;

  const price = validPrice
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: plan.currency || "USD",
      }).format(plan.retailPriceInCents / 100)
    : "Price unavailable";

  function changeStartDate(value: string) {
    if (!value) return;

    setStartDate(value);
    setEndDate(addDays(value, maxDays));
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
            max={localDate(maxStart)}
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
            min={addDays(startDate, minDays)}
            max={addDays(startDate, maxDays)}
            readOnly={exactDuration}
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
          ? `✓ ${days} days — within selected plan`
          : `Please select a period of ${minDays}–${maxDays} days.`}
      </div>

      <label className="sje-field">
        <span>Email address</span>

        <input
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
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
        <strong>{price}</strong>
      </div>

      <button
        type="button"
        className="sje-button"
        disabled
      >
        {ready
          ? "Checkout coming soon"
          : "Complete your travel details"}
      </button>

      <p className="sje-checkout-note">
        Online purchasing is not yet available.
        No payment will be taken.
      </p>
    </div>
  );
}
