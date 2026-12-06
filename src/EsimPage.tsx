
import { useEffect, useState } from "react";
import "./EsimPage.css";

interface EsimPackage {
  id: string;
  destination: string;
  destinationISO2: string;
  dataLimitInGB: number;
  minDays: number;
  maxDays: number;
  retailPriceInCents: number;
  currency: string;
}

interface PackagesResponse {
  success: boolean;
  packages: EsimPackage[];
  afterCursor?: string | null;
}

const destinations = [
  { code: "IRL", name: "Ireland", flag: "🇮🇪" },
  { code: "GBR", name: "United Kingdom", flag: "🇬🇧" },
  { code: "USA", name: "United States", flag: "🇺🇸" },
  { code: "UKR", name: "Ukraine", flag: "🇺🇦" },
  { code: "CAN", name: "Canada", flag: "🇨🇦" },
  { code: "MEX", name: "Mexico", flag: "🇲🇽" },
  { code: "ESP", name: "Spain", flag: "🇪🇸" },
  { code: "FRA", name: "France", flag: "🇫🇷" },
  { code: "DEU", name: "Germany", flag: "🇩🇪" },
  { code: "ITA", name: "Italy", flag: "🇮🇹" },
  { code: "PRT", name: "Portugal", flag: "🇵🇹" },
  { code: "POL", name: "Poland", flag: "🇵🇱" },
  { code: "TUR", name: "Türkiye", flag: "🇹🇷" },
  { code: "ARE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "THA", name: "Thailand", flag: "🇹🇭" },
  { code: "JPN", name: "Japan", flag: "🇯🇵" },
  { code: "NIC", name: "Nicaragua", flag: "🇳🇮" },
  { code: "PER", name: "Peru", flag: "🇵🇪" },
  { code: "BRA", name: "Brazil", flag: "🇧🇷" },
  { code: "JAM", name: "Jamaica", flag: "🇯🇲" },
  { code: "DOM", name: "Dominican Republic", flag: "🇩🇴" },
  { code: "ABW", name: "Aruba", flag: "🇦🇼" },
  { code: "CYM", name: "Cayman Islands", flag: "🇰🇾" },
  { code: "ISL", name: "Iceland", flag: "🇮🇸" },
];

export default function EsimPage() {
  const [search, setSearch] = useState("");
  const [destination, setDestination] = useState(destinations[0]);
  const [packages, setPackages] = useState<EsimPackage[]>([]);
  const [planType, setPlanType] = useState<"fixed" | "unlimited">("fixed");
  const [selectedPlan, setSelectedPlan] = useState<EsimPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPackages() {
      setLoading(true);
      setError("");
      setPackages([]);
      setSelectedPlan(null);

      try {
        const allPackages: EsimPackage[] = [];
        let cursor: string | null = null;
        const seenCursors = new Set<string>();

        do {
          const params = new URLSearchParams({
            destination: destination.code,
          });

          if (cursor) {
            params.set("afterCursor", cursor);
          }

          const response = await fetch(
            `/api/esim/packages?${params.toString()}`,
            { signal: controller.signal }
          );

          if (!response.ok) {
            throw new Error("Unable to load plans.");
          }

          const data = (await response.json()) as PackagesResponse;

          if (!data.success || !Array.isArray(data.packages)) {
            throw new Error("Invalid package response.");
          }

          allPackages.push(...data.packages);
          cursor = data.afterCursor || null;

          if (cursor) {
            if (seenCursors.has(cursor)) {
              throw new Error("Invalid pagination response.");
            }
            seenCursors.add(cursor);
          }
        } while (cursor);

        if (!controller.signal.aborted) {
          setPackages(
            Array.from(
              new Map(allPackages.map((p) => [p.id, p])).values()
            )
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Plans could not be loaded. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPackages();

    return () => controller.abort();
  }, [destination.code, retry]);

  const filteredDestinations = destinations.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase().trim()) ||
      item.code.toLowerCase().includes(search.toLowerCase().trim())
  );

  const filteredPackages = packages
    .filter((item) =>
      planType === "unlimited"
        ? item.dataLimitInGB === -1
        : item.dataLimitInGB > 0
    )
    .sort((a, b) =>
      planType === "unlimited"
        ? a.maxDays - b.maxDays
        : a.dataLimitInGB - b.dataLimitInGB ||
          a.maxDays - b.maxDays
    );

  function formatPrice(plan: EsimPackage) {
  if (!Number.isSafeInteger(plan.retailPriceInCents)) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: plan.currency || "USD",
  }).format(plan.retailPriceInCents / 100);
}
    function formatValidity(plan: EsimPackage) {
    if (plan.minDays === plan.maxDays) {
      return `${plan.maxDays} days`;
    }

    if (plan.minDays === 0) {
      return `Up to ${plan.maxDays} days`;
    }

    return `${plan.minDays}–${plan.maxDays} days`;
  }

  return (
    <div className="sje-page">
      <header className="sje-header">
        <a href="/" className="sje-brand">
          <img src="/logo-sj.png" alt="" />
          <span>SAFE JOURNEY CLUB</span>
        </a>

        <nav className="sje-nav">
          <a href="/">Home</a>
          <a href="/club">The Club</a>
        </nav>
      </header>

      <main className="sje-container">
        <section className="sje-hero">
          <span className="sje-eyebrow">
            SAFE JOURNEY CONNECTIVITY
          </span>

          <h1>Stay connected.<br />Everywhere.</h1>

          <p>
            Discover travel eSIM data plans for your next destination.
          </p>

          <div className="sje-benefits">
            <span>Digital eSIM</span>
            <span>No physical SIM</span>
            <span>No membership required</span>
          </div>
        </section>

        <section className="sje-destinations">
          <h2>Where are you travelling?</h2>

          <input
            className="sje-search"
            type="search"
            aria-label="Search destination"
            placeholder="Search your destination..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="sje-country-grid">
            {filteredDestinations.map((item) => (
              <button
                key={item.code}
                type="button"
                aria-pressed={destination.code === item.code}
                className={`sje-country ${
                  destination.code === item.code ? "active" : ""
                }`}
                onClick={() => {
                  setDestination(item);
                  setSelectedPlan(null);
                }}
              >
                <span className="sje-flag">{item.flag}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          {filteredDestinations.length === 0 && (
            <p className="sje-message">
              No matching destination in our current catalogue.
            </p>
          )}
        </section>

        <section className="sje-plans">
          <div className="sje-plans-heading">
            <h2>{destination.flag} {destination.name} eSIM</h2>

            <div className="sje-tabs">
              <button
                type="button"
                aria-pressed={planType === "fixed"}
                className={planType === "fixed" ? "active" : ""}
                onClick={() => {
                  setPlanType("fixed");
                  setSelectedPlan(null);
                }}
              >
                Fixed Data
              </button>

              <button
                type="button"
                aria-pressed={planType === "unlimited"}
                className={planType === "unlimited" ? "active" : ""}
                onClick={() => {
                  setPlanType("unlimited");
                  setSelectedPlan(null);
                }}
              >
                Unlimited
              </button>
            </div>
          </div>

          {loading && (
            <div className="sje-message" role="status">
              Loading available plans...
            </div>
          )}

          {error && (
            <div className="sje-message" role="alert">
              <p>{error}</p>
              <button
                className="sje-button"
                onClick={() => setRetry((value) => value + 1)}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredPackages.length === 0 && (
            <div className="sje-message">
              No plans available in this category.
            </div>
          )}

          {!loading && !error && filteredPackages.length > 0 && (
            <>
              <p className="sje-count">
                {filteredPackages.length} available plans
              </p>

              <div className="sje-plan-grid">
                {filteredPackages.map((plan) => (
                  <article
                    key={plan.id}
                    className={`sje-plan ${
                      selectedPlan?.id === plan.id ? "selected" : ""
                    }`}
                  >
                    <span className="sje-plan-label">
                      {destination.name}
                    </span>

                    <h3>
                      {plan.dataLimitInGB === -1
                        ? "Unlimited"
                        : `${plan.dataLimitInGB} GB`}
                    </h3>

                    <div className="sje-validity">
                      {formatValidity(plan)}
                    </div>
                    <div className="sje-price">
                      {formatPrice(plan)}
                    </div>
                    <div className="sje-plan-details">
                      <span>Mobile data</span>
                      <span>Digital eSIM</span>
                    </div>

                    <button
                      type="button"
                      className="sje-button"
                      aria-pressed={selectedPlan?.id === plan.id}
                      onClick={() => setSelectedPlan(plan)}
                    >
                      {selectedPlan?.id === plan.id
                        ? "Selected"
                        : "Select plan"}
                    </button>
                  </article>
                ))}
              </div>
            </>
          )}

          {selectedPlan && (
            <div className="sje-selection" aria-live="polite">
              <span className="sje-eyebrow">YOUR SELECTED PLAN</span>

              <h3>
                {destination.flag} {destination.name} ·{" "}
                {selectedPlan.dataLimitInGB === -1
                  ? "Unlimited"
                  : `${selectedPlan.dataLimitInGB} GB`}
              </h3>

              <p>{formatValidity(selectedPlan)}</p>
              <div className="sje-price">
                 {formatPrice(selectedPlan)}
              </div>
              <button className="sje-button" disabled>
                Checkout coming soon
              </button>

              <small>
                Online purchasing is not yet available.
                No payment will be taken.
              </small>
            </div>
          )}
        </section>

        <section className="sje-how">
          <h2>How it works</h2>

          <div className="sje-how-grid">
            <article>
              <span>01</span>
              <h3>Choose your destination</h3>
              <p>Find a data plan that suits your journey.</p>
            </article>

            <article>
              <span>02</span>
              <h3>Install your eSIM</h3>
              <p>
                Once purchasing is enabled, install using your
                activation QR code.
              </p>
            </article>

            <article>
              <span>03</span>
              <h3>Stay connected</h3>
              <p>Use your eSIM according to your plan instructions.</p>
            </article>
          </div>

          <p className="sje-compatibility">
            An unlocked, eSIM-compatible device is required.
          </p>
        </section>
      </main>

      <footer className="sje-footer">
        <span>
          © {new Date().getFullYear()} Safe Journey Club Limited
        </span>
        <a href="mailto:info@safejourney.club">Contact us</a>
        <a href="/club#privacy">Privacy</a>
        <a href="/club#terms">Terms</a>
      </footer>
    </div>
  );
}
