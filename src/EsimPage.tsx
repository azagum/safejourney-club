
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

interface Destination {
  code: string;
  name: string;
  iso2: string;
  supportedCountries: string[];
  isRegional: boolean;
}

interface DestinationsResponse {
  success: boolean;
  count: number;
  destinations: Destination[];
}

const defaultDestination: Destination = {
  code: "IRL",
  name: "Ireland",
  iso2: "IE",
  supportedCountries: ["Ireland"],
  isRegional: false,
};

const popularCodes = [
  "IRL", "GBR", "USA", "UKR",
  "CAN", "MEX", "ESP", "FRA",
  "DEU", "ITA", "PRT", "POL",
  "TUR", "ARE", "THA", "JPN",
  "NIC", "PER", "BRA", "JAM",
  "DOM", "ABW", "CYM", "ISL",
];

function DestinationFlag({
  destination,
}: {
  destination: Destination;
}) {
  const [failed, setFailed] = useState(false);

  if (
    destination.isRegional ||
    !/^[A-Z]{2}$/i.test(destination.iso2)
  ) {
    return (
      <span className="sje-region-icon" aria-hidden="true">
        🌐
      </span>
    );
  }

  if (failed) {
    return (
      <span className="sje-flag">
        {destination.iso2}
      </span>
    );
  }

  return (
    <img
      className="sje-country-flag"
      src={`https://flagcdn.com/w80/${destination.iso2.toLowerCase()}.png`}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function formatPrice(plan: EsimPackage) {
  if (
    !Number.isSafeInteger(plan.retailPriceInCents) ||
    plan.retailPriceInCents <= 0
  ) {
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

export default function EsimPage() {
  const [search, setSearch] = useState("");

  const [destinations, setDestinations] = useState<
    Destination[]
  >([]);

  const [destination, setDestination] =
    useState<Destination>(defaultDestination);

  const [destinationType, setDestinationType] =
    useState<"countries" | "regional">("countries");

  const [showAll, setShowAll] = useState(false);

  const [destinationsLoading, setDestinationsLoading] =
    useState(true);

  const [destinationsError, setDestinationsError] =
    useState("");

  const [destinationsRetry, setDestinationsRetry] =
    useState(0);

  const [packages, setPackages] =
    useState<EsimPackage[]>([]);

  const [planType, setPlanType] =
    useState<"fixed" | "unlimited">("fixed");

  const [selectedPlan, setSelectedPlan] =
    useState<EsimPackage | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDestinations() {
      setDestinationsLoading(true);
      setDestinationsError("");

      try {
        const response = await fetch(
          "/api/esim/destinations",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load destinations.");
        }

        const data =
          (await response.json()) as DestinationsResponse;

        if (
          !data.success ||
          !Array.isArray(data.destinations)
        ) {
          throw new Error("Invalid destinations response.");
        }

        if (!controller.signal.aborted) {
          setDestinations(data.destinations);
        }
      } catch {
        if (!controller.signal.aborted) {
          setDestinationsError(
            "Destinations could not be loaded. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDestinationsLoading(false);
        }
      }
    }

    void loadDestinations();

    return () => controller.abort();
  }, [destinationsRetry]);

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

          const data =
            (await response.json()) as PackagesResponse;

          if (
            !data.success ||
            !Array.isArray(data.packages)
          ) {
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
              new Map(
                allPackages.map((p) => [p.id, p])
              ).values()
            )
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Plans could not be loaded. Please try again."
          );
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

  const query = search.toLowerCase().trim();

  const countryCount = destinations.filter(
    (item) => !item.isRegional
  ).length;

  const regionalCount = destinations.filter(
    (item) => item.isRegional
  ).length;

  const filteredDestinations = destinations
    .filter((item) =>
      destinationType === "regional"
        ? item.isRegional
        : !item.isRegional
    )
    .filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.iso2.toLowerCase().includes(query) ||
        (
          item.isRegional &&
          item.supportedCountries.some((country) =>
            country.toLowerCase().includes(query)
          )
        )
    )
    .sort((a, b) => {
      if (!query && destinationType === "countries") {
        const indexA = popularCodes.indexOf(a.code);
        const indexB = popularCodes.indexOf(b.code);

        const rankA = indexA === -1 ? 999 : indexA;
        const rankB = indexB === -1 ? 999 : indexB;

        if (rankA !== rankB) {
          return rankA - rankB;
        }
      }

      return a.name.localeCompare(b.name);
    });

  const visibleDestinations =
    showAll || query || destinationType === "regional"
      ? filteredDestinations
      : filteredDestinations.slice(0, 24);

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

  function selectDestination(item: Destination) {
    if (item.code !== destination.code) {
      setLoading(true);
      setPackages([]);
      setError("");
      setSelectedPlan(null);
      setPlanType("fixed");
    }

    setDestination(item);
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
            Discover travel eSIM data plans for your
            next destination.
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
            placeholder="Search country or region..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <div className="sje-destination-toolbar">
            <div className="sje-tabs">
              <button
                type="button"
                aria-pressed={
                  destinationType === "countries"
                }
                className={
                  destinationType === "countries"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setDestinationType("countries");
                  setShowAll(false);
                }}
              >
                Countries ({countryCount})
              </button>

              <button
                type="button"
                aria-pressed={
                  destinationType === "regional"
                }
                className={
                  destinationType === "regional"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setDestinationType("regional");
                  setShowAll(false);
                }}
              >
                Regional ({regionalCount})
              </button>
            </div>

            {!destinationsLoading &&
              !destinationsError && (
                <span className="sje-count">
                  {destinations.length} destinations
                </span>
              )}
          </div>

          {destinationsLoading && (
            <div className="sje-message" role="status">
              Loading destinations...
            </div>
          )}

          {destinationsError && (
            <div className="sje-message" role="alert">
              <p>{destinationsError}</p>

              <button
                type="button"
                className="sje-button"
                onClick={() =>
                  setDestinationsRetry((value) => value + 1)
                }
              >
                Try again
              </button>
            </div>
          )}

          {!destinationsLoading &&
            !destinationsError && (
              <>
                <div className="sje-country-grid">
                  {visibleDestinations.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      aria-pressed={
                        destination.code === item.code
                      }
                      className={`sje-country ${
                        destination.code === item.code
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        selectDestination(item)
                      }
                    >
                      <DestinationFlag
                        destination={item}
                      />

                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>

                {visibleDestinations.length === 0 && (
                  <p className="sje-message">
                    No matching destination.
                  </p>
                )}

                {!query &&
                  destinationType === "countries" &&
                  filteredDestinations.length > 24 && (
                    <button
                      type="button"
                      className="sje-view-all"
                      onClick={() =>
                        setShowAll((value) => !value)
                      }
                    >
                      {showAll
                        ? "Show popular destinations"
                        : `View all ${countryCount} destinations`}
                    </button>
                  )}
              </>
            )}
        </section>

        <section className="sje-plans">
          <div className="sje-plans-heading">
            <h2>
              <DestinationFlag
                key={destination.code}
                destination={destination}
              />{" "}
              {destination.name} eSIM
            </h2>

            <div className="sje-tabs">
              <button
                type="button"
                aria-pressed={planType === "fixed"}
                className={
                  planType === "fixed" ? "active" : ""
                }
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
                className={
                  planType === "unlimited" ? "active" : ""
                }
                onClick={() => {
                  setPlanType("unlimited");
                  setSelectedPlan(null);
                }}
              >
                Unlimited
              </button>
            </div>
          </div>

          {destination.isRegional && (
            <details className="sje-coverage">
              <summary>
                Coverage:{" "}
                {destination.supportedCountries.length} countries
              </summary>

              <p>
                {destination.supportedCountries.join(", ")}
              </p>
            </details>
          )}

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
                onClick={() =>
                  setRetry((value) => value + 1)
                }
              >
                Try again
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            filteredPackages.length === 0 && (
              <div className="sje-message">
                No plans available in this category.
              </div>
            )}

          {!loading &&
            !error &&
            filteredPackages.length > 0 && (
              <>
                <p className="sje-count">
                  {filteredPackages.length} available plans
                </p>

                <div className="sje-plan-grid">
                  {filteredPackages.map((plan) => (
                    <article
                      key={plan.id}
                      className={`sje-plan ${
                        selectedPlan?.id === plan.id
                          ? "selected"
                          : ""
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
                        aria-pressed={
                          selectedPlan?.id === plan.id
                        }
                        onClick={() =>
                          setSelectedPlan(plan)
                        }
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
            <div
              className="sje-selection"
              aria-live="polite"
            >
              <span className="sje-eyebrow">
                YOUR SELECTED PLAN
              </span>

              <h3>
                <DestinationFlag
                  key={destination.code}
                  destination={destination}
                />{" "}
                {destination.name} ·{" "}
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
              <p>
                Find a data plan that suits your journey.
              </p>
            </article>

            <article>
              <span>02</span>
              <h3>Install your eSIM</h3>
              <p>
                Once purchasing is enabled, install using
                your activation QR code.
              </p>
            </article>

            <article>
              <span>03</span>
              <h3>Stay connected</h3>
              <p>
                Use your eSIM according to your plan
                instructions.
              </p>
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

        <a href="mailto:info@safejourney.club">
          Contact us
        </a>

        <a href="/club#privacy">Privacy</a>
        <a href="/club#terms">Terms</a>
      </footer>
    </div>
  );
}

