import { useState } from "react";
import { useEffect } from "react";
// later: useEffect(() => { if (externalCycle) setCycle(externalCycle); }, [externalCycle]);
import ClubProgressJar from "./components/ClubProgressJar";
import UaClubPage from "./UaClubPage";
import InsuranceUaPage from "./InsuranceUa";
import VitrinePage from "./VitrinePage";
import EsimPage from "./EsimPage";
import EsimOrderPage from "./EsimOrderPage";
import CookieBanner from "./CookieBanner";
import "./index.css";

const features = [
  {
    title: "Premium travel & lifestyle hub",
    text: "A private club for people who want smarter journeys: flights, stays, insurance, and curated experiences — all in one modern platform.",
  },
  {
    title: "RWA & tokenized rewards ready",
    text: "Built with the future in mind: real-world assets, tokenized perks, on-chain transparency — without forcing anyone into crypto.",
  },
  {
    title: "Flexible for your journey",
    text: "Use it just for better booking deals — or go deeper: rewards, club tiers, curated trips, and, in future, co-ownership models.",
  },
];
interface Tier {
  name: string;
  price: string;
  badge: string;
  perks: string[];
}
const tiers: Tier[] = [
  {
  name: "Explorer",
  price: "Free",
  badge: "",
  perks: [
    "Access to Safe Journey newsletter",
    "Selected travel tips and Safe Warnings",
    "Occasional member deals and early previews",
    "Basic club orientation and updates", 
  ],
},
  {
    name: "Member",
    price: "€19 / year",
    badge: "Most popular",
    perks: [
      "Preferred access to selected hotels & stays",
      "Priority to new Club tools and pilot offers",
      "Full Safe Journey Advisor briefs",
      "Invitations to early member programs",
    ],
  },
  {
    name: "Black Circle",
    price: "Bespoke / Custom",
    badge: "Elite tier",
    perks: [
      "Closed-circle curated travel & lifestyle access",
      "Priority on RWA / co-ownership pilots",
      "Personal concierge-style support (limited)",
      "Highest visibility on new Club experiments",
    ],
  },
];

interface NavbarProps {
  onJoinClick: (tier: string) => void;
  onSignInClick: () => void; // Додано новий пропс для Sign in
}

function Navbar({ onJoinClick, onSignInClick }: NavbarProps): React.JSX.Element {
  return (
    <nav className="sj-nav">
      <div className="sj-nav-inner">
        <div className="sj-logo">
          <img
  src="/logo-sj.png"
  alt="Safe Journey Club"
  className="sj-logo-img"
  width={36}
  height={36}
/>
          <span className="sj-logo-text">Safe Journey Club</span>
        </div>

        <div className="sj-nav-links">
          <a href="#overview">Overview</a>
          <a href="#esim">eSIM</a>
          <a href="#transfers">Fast Transfers</a>
          <a href="#benefits">Benefits</a>
          <a href="#tiers">Membership</a>
          <a href="#future">Future</a>
        </div>

        <div className="sj-nav-actions">
          {/* Кнопка тепер активна та викликає сповіщення */}
          <button className="sj-btn ghost" onClick={onSignInClick}>
            Sign in
          </button>
          <button className="sj-btn primary" onClick={() => onJoinClick("Explorer")}>
            Join the Club
          </button>
          <a href="/ua" className="sj-btn ghost" style={{ textDecoration: "none" }}>
  UA
</a>
        </div>
      </div>
    </nav>
  );
}

interface HeroProps {
  onJoinClick: (tier: string) => void;
}

function Hero({ onJoinClick }: HeroProps): React.JSX.Element {
  const handleLearnMore = () => {
    const benefitsSection = document.getElementById("benefits");
    if (benefitsSection) {
      benefitsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sj-hero" id="overview">
      <div className="sj-hero-inner">
        <div className="sj-hero-left">
          <span className="sj-chip">Safe Journey Club · Members only mindset</span>

          <h1>Welcome to the Club</h1>

          <p className="sj-hero-sub" style={{ fontSize: "1.25rem", fontWeight: 600 }}>
            <span className="sj-gradient-text">
              Smarter routes. Clearer risks. Better control.
            </span>
          </p>

          <p className="sj-hero-sub">
            A modern members club for people who want calmer, more intentional travel.
          </p>

          <div className="sj-hero-actions">
            <button
              className="sj-btn primary sj-btn-large"
              onClick={() => onJoinClick("Explorer")}
            >
              Join the Club — Free
            </button>

            <button
              className="sj-btn ghost sj-btn-large"
              onClick={handleLearnMore}
            >
              See how it works
            </button>
          </div>

          <div className="sj-hero-meta">
            <span>Explorer access is free. No noise. No pressure.</span>
          </div>
        </div>

        <div className="sj-hero-right">
          <div className="sj-card">
            <div className="sj-card-header">
              <span className="sj-chip small">Concept preview</span>
              <h2>Safe Journey Card</h2>
              <p>
                A future multi-currency card & rewards layer that can sit on
                top of your journeys — online and offline.
              </p>
            </div>

            <div className="sj-card-visual">
              <div className="sj-virtual-card">
                <div className="sj-virtual-top">
                  <span className="sj-virtual-logo">
                    <img
                      src="/logo-sj-card.png"
                      alt="SJ"
                      width={40}
                      height={40}
                      style={{
                        display: "block",
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  </span>
                  <span className="sj-virtual-tier">Black Circle</span>
                </div>
                <div className="sj-virtual-number">
                  5524 · 8231 · 09•• · ••••
                </div>
                <div className="sj-virtual-bottom">
                  <span>SAFE JOURNEY CLUB</span>
                  <span>VALID — FUTURE</span>
                </div>
              </div>
            </div>

            <div className="sj-card-footer">
              <span>Phase 1: Travel & perks</span>
              <span>Phase 2: RWA pilots</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
function ManifestoSection() {
  return (
    <section className="sj-section" style={{ padding: "48px 20px", textAlign: "center" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <h2 style={{ marginBottom: "16px" }}>Not a booking site. A members club.</h2>
        <p style={{ color: "#64748b", lineHeight: 1.7, marginBottom: "12px" }}>
          Safe Journey Club exists for people who travel with intention.
          We look for clearer routes, better timing, and fewer surprises.
        </p>
        <p style={{ color: "#64748b", lineHeight: 1.7 }}>
          Members get practical advantages: smarter search, safety briefings,
          and access to selected partners.
        </p>
        <p style={{ marginTop: "20px", fontWeight: 600 }}>
          Travel with more control.
        </p>
      </div>
    </section>
  );
}
function EsimSection(): React.JSX.Element {
  return (
    <section id="esim" className="sj-section">
      <div className="sj-section-header">
        <h2>Safe Journey eSIM</h2>
        <p>
          Local-style data in your destination — without a store visit,
          a local ID queue, or a long contract.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: "24px",
          maxWidth: "960px",
          margin: "0 auto",
          alignItems: "stretch",
        }}
      >
        {/* Main card */}
        <div
          style={{
            background: "#0f172a",
            borderRadius: "16px",
            padding: "28px 24px",
            border: "1px solid #1e293b",
            color: "#e2e8f0",
          }}
        >
          <div
            style={{
              display: "inline-block",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#2dd4bf",
              marginBottom: "12px",
            }}
          >
            Destination connectivity
          </div>

          <h3 style={{ color: "#fff", fontSize: "1.35rem", marginBottom: "12px" }}>
            Feel local. Skip the paperwork.
          </h3>

          <p style={{ color: "#94a3b8", lineHeight: 1.6, marginBottom: "20px" }}>
            Buy a destination eSIM before you fly. Install with a QR code,
            keep your home number, and use data like a local plan —
            without visiting a shop or signing a local contract.
          </p>

          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: "0 0 24px 0",
              display: "grid",
              gap: "10px",
              color: "#cbd5e1",
              fontSize: "0.95rem",
            }}
          >
            <li>✓ Country & regional data packs</li>
            <li>✓ QR activation before you land</li>
            <li>✓ Keep your primary SIM for calls & SMS</li>
            <li>✓ Branded Safe Journey network experience</li>
          </ul>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <a
              href="#tiers"
              className="sj-btn primary"
              style={{ textDecoration: "none" }}
            >
              Unlock with Membership
            </a>
            <a
              href="mailto:info@safejourney.club?subject=Safe%20Journey%20eSIM%20request"
              className="sj-btn ghost"
              style={{ textDecoration: "none" }}
            >
              Request eSIM
            </a>
          </div>

          <p
            style={{
              marginTop: "18px",
              fontSize: "0.8rem",
              color: "#64748b",
              lineHeight: 1.5,
            }}
          >
            Currently offered as destination packs (one country or region per
            plan). Global multi-country packs will be added as our connectivity
            partners enable them.
          </p>
        </div>

        {/* Side card */}
        <div
          style={{
            background: "linear-gradient(160deg, #1e1b4b 0%, #0f172a 100%)",
            borderRadius: "16px",
            padding: "28px 24px",
            border: "1px solid #312e81",
            color: "#e2e8f0",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h4 style={{ color: "#fff", marginBottom: "12px", fontSize: "1.1rem" }}>
            How it works
          </h4>
          <ol
            style={{
              margin: 0,
              paddingLeft: "18px",
              color: "#94a3b8",
              lineHeight: 1.7,
              fontSize: "0.95rem",
            }}
          >
            <li>Choose your destination country or region</li>
            <li>Get a QR code in your member area / email</li>
            <li>Install before you land</li>
            <li>Turn on data roaming and go</li>
          </ol>

          <p
            style={{
              marginTop: "20px",
              fontSize: "0.85rem",
              color: "#64748b",
              lineHeight: 1.5,
            }}
          >
            Best for trips focused on one country or region. For frequent
            multi-stop travel, multi-country options are on the roadmap.
          </p>
        </div>
      </div>
    </section>
  );
}
type FlightCard = {
  id: string;
  route: string;
  when: string;
  flights: string;
  stops: string;
  price: string;
};

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function formatTime(value?: string) {
  if (!value) return "";
  const match = value.match(/(\d{2}:\d{2})/);
  return match ? match[1] : value.slice(11, 16);
}

function extractOffers(json: any): FlightCard[] {
  const root = json?.CatalogProductOfferingsResponse || json;
  const referenceLists = asArray(root?.ReferenceList);

  const flightsById = new Map<string, any>();
  const productsById = new Map<string, any>();

  for (const list of referenceLists) {
    if (list?.["@type"] === "ReferenceListFlight") {
      for (const flight of asArray(list.Flight)) {
        if (flight?.id) flightsById.set(flight.id, flight);
      }
    }
    if (list?.["@type"] === "ReferenceListProduct") {
      for (const product of asArray(list.Product)) {
        if (product?.id) productsById.set(product.id, product);
      }
    }
  }

  const offerings = asArray(root?.CatalogProductOfferings?.CatalogProductOffering);
  const cards: FlightCard[] = [];

  offerings.forEach((offering: any, offerIndex: number) => {
    const options = asArray(offering?.ProductBrandOptions);

    options.forEach((option: any, optionIndex: number) => {
      const brandOffers = asArray(option?.ProductBrandOffering);
      const first = brandOffers[0];
      if (!first) return;

      const priceObj = first.BestCombinablePrice || first.Price;
      const amount = priceObj?.TotalPrice;
      const currency = priceObj?.CurrencyCode?.value || "";
      if (amount == null) return;

      const productRef = first?.Product?.[0]?.productRef;
      const product = productRef ? productsById.get(productRef) : null;

      const flightRefs = asArray(option?.flightRefs);
      const segments = asArray(product?.FlightSegment);

      const resolvedFlights = (
        segments.length
          ? segments
              .map((seg: any) => flightsById.get(seg?.Flight?.FlightRef))
              .filter(Boolean)
          : flightRefs
              .map((ref: string) => flightsById.get(ref))
              .filter(Boolean)
      ) as any[];

      const firstFlight = resolvedFlights[0];
      const lastFlight = resolvedFlights[resolvedFlights.length - 1];

      const fromCode = offering?.Departure || firstFlight?.Departure?.location || "";
      const toCode = offering?.Arrival || lastFlight?.Arrival?.location || "";

      const dep = formatTime(
        firstFlight?.Departure?.date || firstFlight?.Departure?.time
      );
      const arr = formatTime(
        lastFlight?.Arrival?.date || lastFlight?.Arrival?.time
      );

      const flightLabel = resolvedFlights
        .map((f) => `${f.carrier || ""}${f.number || ""}`.trim())
        .filter(Boolean)
        .join(" · ");

      const stopCount = Math.max(resolvedFlights.length - 1, 0);

      cards.push({
        id: `${offering?.id || offerIndex}-${optionIndex}`,
        route: `${fromCode} → ${toCode}`,
        when: dep && arr ? `${dep} – ${arr}` : "Time on request",
        flights: flightLabel || "Flight details",
        stops: stopCount === 0 ? "Direct" : `${stopCount} stop${stopCount > 1 ? "s" : ""}`,
        price: `${amount} ${currency}`.trim(),
      });
    });
  });

  const unique = new Map<string, FlightCard>();
  for (const card of cards) {
    const key = `${card.route}|${card.when}|${card.price}|${card.flights}`;
    if (!unique.has(key)) unique.set(key, card);
  }

  return Array.from(unique.values()).slice(0, 8);
}

function SearchAndAISection() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [aiQuery, setAiQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [offers, setOffers] = useState<FlightCard[]>([]);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

  const handleClassicSearch = (provider: "kayak" | "trip") => {
    if (!from || !to || !date) {
      alert("Please fill From, To and Date");
      return;
    }

    if (provider === "kayak") {
      const url = `https://www.kayak.com/flights/${from.toUpperCase()}-${to.toUpperCase()}/${date}?sort=bestflight_a`;
      window.open(url, "_blank");
    } else {
      const url = "https://www.trip.com/flights/?Allianceid=7455498&SID=283527301";
      window.open(url, "_blank");
    }
  };

  const runSearch = async (fromCode: string, toCode: string, dateStr: string) => {
    setLoading(true);
    setError("");
    setOffers([]);

    try {
      const res = await fetch(`${API_BASE}/api/flights/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: fromCode,
          to: toCode,
          date: dateStr,
          adults: 1,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || json?.details || "Search failed");
      }

      const list = extractOffers(json);
      if (!list.length) {
        setError("No offers found for this route and date.");
      } else {
        setOffers(list);
      }
    } catch (e: any) {
      setError(e?.message || "Search failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleClubSearch = async () => {
    if (!from || !to || !date) {
      alert("Please fill From, To and Date");
      return;
    }
    await runSearch(from.toUpperCase(), to.toUpperCase(), date);
  };

  const handleAISubmit = async () => {
    if (!aiQuery.trim()) return;

    const text = aiQuery.toLowerCase();
    const cityMap: Record<string, string> = {
      lisbon: "LIS",
      лісабон: "LIS",
      dublin: "DUB",
      дублін: "DUB",
      barcelona: "BCN",
      барселона: "BCN",
      istanbul: "IST",
      стамбул: "IST",
      bangkok: "BKK",
      бангкок: "BKK",
      rome: "FCO",
      рим: "FCO",
      prague: "PRG",
      прага: "PRG",
      dubai: "DXB",
      дубай: "DXB",
      paris: "CDG",
      париж: "CDG",
      warsaw: "WAW",
      варшава: "WAW",
      "new york": "JFK",
      "los angeles": "LAX",
      berlin: "BER",
      берлін: "BER",
    };

    let toCode = "LIS";
    for (const [name, code] of Object.entries(cityMap)) {
      if (text.includes(name)) {
        toCode = code;
        break;
      }
    }

    let fromCode = "DUB";
    if (text.includes("berlin") || text.includes("берлін")) fromCode = "BER";
    if (text.includes("warsaw") || text.includes("варшав")) fromCode = "WAW";
    if (text.includes("new york") || text.includes("jfk")) fromCode = "JFK";
    if (text.includes("dublin") || text.includes("дублін")) fromCode = "DUB";

    const d = new Date();
    d.setDate(d.getDate() + 30);
    const dateStr = d.toISOString().slice(0, 10);

    setFrom(fromCode);
    setTo(toCode);
    setDate(dateStr);
    setAiQuery("");

    await runSearch(fromCode, toCode, dateStr);
  };

  return (
    <section className="sj-section" style={{ padding: "60px 20px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", marginBottom: "12px" }}>
          Find your next safe journey
        </h2>
        <p style={{ textAlign: "center", color: "#64748b", marginBottom: "40px" }}>
          Search club fares, or compare on Kayak and Trip.com
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
          }}
        >
          <div
            style={{
              background: "#0f172a",
              borderRadius: "20px",
              padding: "32px 28px",
              border: "1px solid #1e293b",
            }}
          >
            <h3 style={{ color: "#fff", marginBottom: "8px", fontSize: "1.35rem" }}>
              Classic Search
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "0.95rem", marginBottom: "24px" }}>
              Live fares via Travelport. Kayak and Trip.com stay as compare options.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input
                type="text"
                placeholder="From (e.g. DUB)"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="To (e.g. LIS)"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                style={inputStyle}
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={inputStyle}
              />

              <button
                className="sj-btn primary"
                onClick={handleClubSearch}
                disabled={loading}
              >
                {loading ? "Searching…" : "Search club fares"}
              </button>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  className="sj-btn ghost"
                  style={{ flex: 1 }}
                  onClick={() => handleClassicSearch("kayak")}
                >
                  Compare on Kayak
                </button>
                <button
                  className="sj-btn ghost"
                  style={{ flex: 1 }}
                  onClick={() => handleClassicSearch("trip")}
                >
                  Trip.com
                </button>
              </div>

              {error && (
                <p style={{ color: "#fca5a5", fontSize: "0.9rem", margin: 0 }}>{error}</p>
              )}

              {offers.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
                  {offers.map((offer) => (
                    <div
                      key={offer.id}
                      style={{
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        padding: "12px 14px",
                        color: "#e2e8f0",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                        <strong>{offer.route}</strong>
                        <span style={{ color: "#DBB558" }}>{offer.price}</span>
                      </div>
                      <div style={{ color: "#e2e8f0", marginTop: "6px" }}>{offer.when}</div>
                      <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "4px" }}>
                        {offer.flights} · {offer.stops}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              background: "#0f172a",
              borderRadius: "20px",
              padding: "32px 28px",
              border: "1px solid #1e293b",
            }}
          >
            <h3 style={{ color: "#fff", marginBottom: "8px", fontSize: "1.35rem" }}>
              AI Travel Assistant
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "0.95rem", marginBottom: "24px" }}>
              Tell us where & when — get smart ideas
            </p>

            <textarea
              placeholder="e.g. 5 days in Lisbon in October, budget €800, flights from Dublin"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              rows={5}
              style={{
                ...inputStyle,
                resize: "vertical",
                minHeight: "120px",
              }}
            />

            <button
              className="sj-btn primary"
              style={{ width: "100%", marginTop: "16px" }}
              onClick={handleAISubmit}
              disabled={loading}
            >
              {loading ? "Searching…" : "Get Ideas"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// Спільний стиль для інпутів
const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #334155",
  background: "#1e293b",
  color: "#fff",
  fontSize: "0.95rem",
  outline: "none",
};
// --- ПОШУК ГОТЕЛІВ ---
const stayCards = [
  {
    name: "Seafront city hotel",
    place: "Lisbon, Portugal",
    score: "4.7",
    reviews: "1,284 reviews",
    snippet: "Walk to the waterfront. Quiet rooms, strong breakfast.",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Old town stay",
    place: "Prague, Czechia",
    score: "4.6",
    reviews: "986 reviews",
    snippet: "Central location. Good for a short city break.",
    image:
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Harbour view hotel",
    place: "Dubai, UAE",
    score: "4.8",
    reviews: "2,104 reviews",
    snippet: "High floor views. Pool and late check-out often available.",
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
  },
];

function TravelAccessSection(): React.JSX.Element {
  const tripHotelsUrl = "https://www.trip.com/t/2uaIDWYHiS2";

  return (
    <section id="stays" className="sj-section sj-section-alt">
      <div className="sj-section-header">
        <h2>Stays</h2>
<p>
  A few places members look at first. Photos and guest scores here, live prices on our hotel partner.
</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "18px",
        }}
      >
        {stayCards.map((hotel) => (
          <a
            key={hotel.name}
            href={tripHotelsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              background: "#0f172a",
              borderRadius: "18px",
              overflow: "hidden",
              border: "1px solid #1e293b",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <div style={{ position: "relative", height: "180px" }}>
              <img
                src={hotel.image}
                alt={hotel.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "12px",
                  bottom: "12px",
                  background: "#111827",
                  color: "#fff",
                  borderRadius: "10px",
                  padding: "6px 10px",
                  fontWeight: 700,
                }}
              >
                {hotel.score}
                <span style={{ fontWeight: 500, opacity: 0.7 }}> / 5</span>
              </div>
            </div>

            <div style={{ padding: "16px" }}>
              <h3 style={{ margin: "0 0 4px", color: "#fff", fontSize: "1.05rem" }}>
                {hotel.name}
              </h3>
              <p style={{ margin: "0 0 8px", color: "#94a3b8", fontSize: "0.9rem" }}>
                {hotel.place}
              </p>
              <p style={{ margin: "0 0 10px", color: "#cbd5e1", fontSize: "0.92rem" }}>
                {hotel.snippet}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#DBB558", fontSize: "0.85rem" }}>{hotel.reviews}</span>
                <span style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>See prices →</span>
              </div>
            </div>
          </a>
        ))}
      </div>

      <p className="sj-flight-note text-center" style={{ marginTop: "18px" }}>
  Sample stays. Choose city and dates on the partner page.
</p>
    </section>
  );
}

function CryptoTransferSection(): React.JSX.Element {
  const [amount, setAmount] = useState<number>(100);
  const [network, setNetwork] = useState<string>("SOLANA");
  
  const fee = (amount * 0.005).toFixed(2); 
  const wiseFee = (amount * 0.015 + 0.5).toFixed(2); 
  const saving = (Number(wiseFee) - Number(fee)).toFixed(2);

  const handleTransfer = (): void => {
  const cryptoToken = network === "SOLANA" ? "SOL_USDC" : "XRP_XRP";
  
  // ТИМЧАСОВО: Використовуємо Demo-сервер, який не вимагає верифікованого ключа
  const baseUrl = "https://ramp.network"; 
  
  const params = new URLSearchParams({
    hostAppName: "Safe Journey Club",
    fiatCurrency: "EUR",
    fiatAmount: amount.toString(),
    cryptoAsset: cryptoToken,
    // hostApiKey: "ВАШ_ТЕСТОВИЙ_КЛЮЧ" // Сюди згодом вставите ключ, коли схвалять заявку
  });

  const providerUrl = `${baseUrl}/?${params.toString()}`;
  window.open(providerUrl, "_blank", "width=500,height=700,noopener,noreferrer");
};

  return (
    <section id="transfers" className="sj-section sj-section-alt">
      <div className="sj-section-header">
        <h2>Web3-Powered Global Transfers</h2>
        <p>
          Explore fast cross-border payment routes using modern digital-asset
          infrastructure.
        </p>
      </div>

      <div className="sj-flight-box crypto-box">
        <div className="sj-crypto-form">
          <div className="sj-input-group">
            <label>You Send (EUR)</label>

            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={10}
            />
          </div>

          <div className="sj-input-group">
            <label>Network Route</label>

            <select
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
            >
              <option value="SOLANA">Solana / USDC</option>
              <option value="RIPPLE">XRP Ledger / XRP</option>
            </select>
          </div>

          <button
            className="sj-btn primary"
            onClick={handleTransfer}
          >
            Explore Transfer
          </button>
        </div>

        <div className="sj-crypto-metrics">
          <div className="metric-item">
            <span>Illustrative platform fee (0.5%):</span>
            <strong>€{fee}</strong>
          </div>

          <div className="metric-item highlight-metric">
            <span>Illustrative difference:</span>
            <strong>€{saving}</strong>
          </div>
        </div>

        <p className="sj-flight-note text-center">
          Final rates, fees, availability and transaction processing are
          provided by the selected third-party provider.
        </p>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section id="benefits" className="sj-section">
      <div className="sj-section-header">
        <h2>What is Safe Journey Club?</h2>
        <p>
          Think of it as a modern, lightweight Diners/Amex-style layer — built
          for people who combine travel, digital finance, and long-term
          thinking.
        </p>
      </div>

      <div className="sj-grid sj-grid-3">
        {features.map((f) => (
          <div className="sj-tile" key={f.title}>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

interface TiersSectionProps {
  onTierSelect: (tierName: string) => void;
}

function TiersSection({ onTierSelect }: TiersSectionProps): React.JSX.Element {
  return (
    <section id="tiers" className="sj-section">
      <div className="sj-section-header">
        <h2>Membership Tiers & Instant Access</h2>
        <p>
          We don't believe in waiting lists. Choose your path, create an account, 
          and start your smarter journey with Safe Journey Club today.
        </p>
      </div>

      <div className="sj-grid sj-grid-3 sj-tiers-grid">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`sj-tier ${tier.badge ? "sj-tier-highlight" : ""}`}
          >
            <div className="sj-tier-head">
              <h3>{tier.name}</h3>
              {tier.badge && <span className="sj-badge">{tier.badge}</span>}
            </div>
            <p className="sj-tier-price">{tier.price}</p>
            <ul className="sj-tier-list">
              {tier.perks.map((perk: string) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
            {/* Усі кнопки тепер активні, фіолетові та зрозумілі */}
            <button 
              className="sj-btn primary full"
              onClick={() => onTierSelect(tier.name)}
            >
              {tier.name === "Black Circle" ? "Request Black Card" : `Join as ${tier.name}`}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function FutureSection(): React.JSX.Element {
  return (
    <section id="future" className="sj-section sj-section-alt">
      <div className="sj-section-header">
        <h2>The Journey: From Travel Club to RWA Layer</h2>
        <p>
          Safe Journey Club is built deliberately and slowly — establishing
          trust, real-world utility, and robust compliance partnerships first.
        </p>
      </div>

      <div className="sj-roadmap">
        {/* PHASE 1 */}
        <div className="sj-roadmap-item">
          <span className="sj-step">Phase 1</span>
          <h3>Travel & Perks Foundation</h3>
          <p>
            Curated bookings, insurance coordination, and premium travel
            lifestyle benefits for members — completely localized and
            friction-free.
          </p>
        </div>

        {/* OFFICIAL INFRASTRUCTURE PARTNERS */}
        <div style={{ margin: "40px 0", textAlign: "center" }}>
          <div
            style={{
              color: "#2dd4bf",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              marginBottom: "20px",
              textTransform: "uppercase",
            }}
          >
            Official Infrastructure Partners
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
              maxWidth: "900px",
              margin: "0 auto",
            }}
          >
            {/* Wallester */}
            <div
              style={{
                background: "#0f172a",
                borderRadius: "16px",
                padding: "28px 24px",
                textAlign: "left",
                border: "1px solid #1e293b",
              }}
            >
              <h3
                style={{
                  color: "#fff",
                  fontSize: "1.15rem",
                  marginBottom: "10px",
                }}
              >
                Wallester Infrastructure
              </h3>
              <p
                style={{
                  color: "#94a3b8",
                  fontSize: "0.9rem",
                  lineHeight: 1.5,
                  marginBottom: "20px",
                }}
              >
                Advanced corporate Visa card issuance, instant digital
                onboarding, and elite spending controls.
              </p>
              <a
                href="https://wallester.com/atrk?c=00fe5bd3-1975-4bfe-89bc-0c2631357a6b&promo=direct_link"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-block",
                  width: "100%",
                  textAlign: "center",
                  background: "#2dd4bf",
                  color: "#0f172a",
                  fontWeight: 600,
                  padding: "12px 16px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                Issue Cards via Wallester →
              </a>
            </div>

            {/* Wise */}
            <div
              style={{
                background: "#0f172a",
                borderRadius: "16px",
                padding: "28px 24px",
                textAlign: "left",
                border: "1px solid #1e293b",
              }}
            >
              <h3
                style={{
                  color: "#fff",
                  fontSize: "1.15rem",
                  marginBottom: "10px",
                }}
              >
                Wise Business Banking
              </h3>
              <p
                style={{
                  color: "#94a3b8",
                  fontSize: "0.9rem",
                  lineHeight: 1.5,
                  marginBottom: "20px",
                }}
              >
                Multi-currency business accounts, real exchange rates, and
                international payment routing.
              </p>
              <a
                href="https://wise.com/invite/dic/oleksiiz72"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-block",
                  width: "100%",
                  textAlign: "center",
                  background: "#2dd4bf",
                  color: "#0f172a",
                  fontWeight: 600,
                  padding: "12px 16px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                Open Account via Wise →
              </a>
            </div>
          </div>
        </div>

        {/* PHASE 2 */}
        <div className="sj-roadmap-item">
          <span className="sj-step">Phase 2</span>
          <h3>Global Web3 Remittances</h3>
          <p>
            Integration of Solana and Ripple liquidity bridges to provide
            high-speed, ultra-low-fee worldwide transfers disguised as a
            premium loyalty perk.
          </p>
        </div>

        {/* PHASE 3 */}
        <div className="sj-roadmap-item">
          <span className="sj-step">Phase 3</span>
          <h3>RWA & Co-Ownership Pilots</h3>
          <p>
            Carefully structured real-world asset experiments — for example,
            co-owned stays, premium properties, and curated transport housing
            pilots.
          </p>
        </div>
      </div>
    </section>
  );
}

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "TERMS" | "PRIVACY"; // Додали правило для вкладки за замовчуванням
}

function TermsModal({ isOpen, onClose, defaultTab = "TERMS" }: TermsModalProps): React.JSX.Element | null {
  const [activeTab, setActiveTab] = useState<"TERMS" | "PRIVACY">(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  return (
    <div className="sj-modal-overlay" onClick={onClose}>
      <div className="sj-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="sj-modal-tabs" style={{ display: "flex", borderBottom: "1px solid #222733" }}>
          <button 
            onClick={() => setActiveTab("TERMS")}
            style={{ flex: 1, padding: "16px", background: "none", color: activeTab === "TERMS" ? "#64ffda" : "#8892b0", border: "none", borderBottom: activeTab === "TERMS" ? "2px solid #64ffda" : "none", fontWeight: "bold", cursor: "pointer" }}
          >
            Terms of Service
          </button>
          <button 
            onClick={() => setActiveTab("PRIVACY")}
            style={{ flex: 1, padding: "16px", background: "none", color: activeTab === "PRIVACY" ? "#64ffda" : "#8892b0", border: "none", borderBottom: activeTab === "PRIVACY" ? "2px solid #64ffda" : "none", fontWeight: "bold", cursor: "pointer" }}
          >
            Privacy Policy
          </button>
        </div>
        
        <div className="sj-modal-body">
          {activeTab === "TERMS" ? (
            <>
              <p style={{ fontSize: "0.85rem", color: "#8892b0", marginBottom: "20px" }}><strong>Last Updated:</strong> September 18, 2026</p>
              <p>Welcome to Safe Journey Club. Please read these Terms of Service carefully before using the website operated by <strong>Safe Journey Club Limited</strong>, Ireland (Reg. No. <strong>751178</strong>).</p>
              <h4>💡 1. Scope of Service & Non-Regulated Status</h4>
              <p>1.1. Safe Journey Club Limited is a premium travel, lifestyle, and loyalty infrastructure platform. The Platform acts exclusively as a technology layer designed to offer membership perks and software integration tools. The Company is not a bank, not an Electronic Money Institution (EMI), and not a licensed custodian.</p>
              <h4>➡️ 2. Integration of Third-Party Licensed Partners</h4>
              <p>2.1. All regulated financial services, multi-currency card issuance, and fiat payment handling are executed entirely by our licensed third-party embedded banking partners, including but not limited to <strong>Wallester AS</strong>. All fiat-to-crypto and crypto-to-fiat transactions are managed and settled directly by <strong>Ramp Network</strong>.</p>
              <h4>⚠️ 3. Anti-Money Laundering (AML) & User Verification</h4>
              <p>3.1. To access advanced features or third-party widgets, users must comply with all verification checks initiated by our partner networks. Any attempt to use the technical interface for illicit activities will result in an immediate, permanent ban.</p>
              <h4>📅 4. Governing Law</h4>
              <p>4.1. These Terms shall be governed, construed, and enforced in accordance with the laws of <strong>Ireland</strong>. Any legal actions shall be resolved within the competent courts of Ireland.</p>
            </>
          ) : (
            <>
              <p style={{ fontSize: "0.85rem", color: "#8892b0", marginBottom: "20px" }}><strong>Effective Date:</strong> September 21, 2026</p>
              <p><strong>Safe Journey Club Limited</strong>, Ireland (Reg. No. <strong>751178</strong>) is committed to protecting your privacy in compliance with the <strong>EU General Data Protection Regulation (GDPR)</strong>.</p>
              <h4>1. Data Controller</h4>
              <p>For any data protection inquiries, you may contact our compliance team at: <strong>info@safejourney.club</strong>.</p>
              <h4>2. Information We Collect</h4>
              <p>We collect your Full Name, Email Address, and selected membership tier to deliver software and club access. We do not sell or lease your profile records.</p>
              <h4>3. Processing of Biometric Data (KYC)</h4>
              <p>We do not collect or store your official ID documents, passports, or biometric metadata on our servers. All identity authentication protocols are safely managed directly by our dedicated data processor: <strong>Sumsub</strong>.</p>
              <h4>4. Your GDPR Rights</h4>
              <p>You hold complete statutory rights to access, rectify, restrict, or demand the permanent erasure of your personal data from our platform systems at any moment.</p>
            </>
          )}
        </div>
        <div className="sj-modal-footer">
          <button className="sj-btn primary" onClick={onClose}>I Understand</button>
        </div>
      </div>
    </div>
  );
}

interface FooterProps {
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenCookies: () => void;
}

function Footer({ onOpenTerms, onOpenPrivacy, onOpenCookies }: FooterProps): React.JSX.Element {
  return (
    <footer className="sj-footer">
      <div className="sj-footer-inner">
        <div>
          <div className="sj-logo small">
            <span className="sj-logo-mark" />
            <span className="sj-logo-text">Safe Journey Club</span>
          </div>
          <p className="sj-footer-text">Not a booking site. A members club for smarter, safer journeys.</p>
        </div>
        <div className="sj-footer-cols">
          <div>
            <h4>Social</h4>
            <a href="https://x.com/SAFEJOURNEYCLUB" target="_blank" rel="noreferrer">X (Twitter)</a>
          </div>
          <div>
            <h4>Legal</h4>
            <a
              href="#terms"
              onClick={(e) => { e.preventDefault(); window.location.hash = "terms"; onOpenTerms(); }}
              className="sj-footer-link-btn"
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", textAlign: "left", display: "block", marginBottom: "8px", textDecoration: "none" }}
            >
              Terms of Service
            </a>
            <a
              href="#privacy"
              onClick={(e) => { e.preventDefault(); window.location.hash = "privacy"; onOpenPrivacy(); }}
              className="sj-footer-link-btn"
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", textAlign: "left", display: "block", marginBottom: "8px", textDecoration: "none" }}
            >
              Privacy Policy
            </a>
            <a
              href="#cookies"
              onClick={(e) => { e.preventDefault(); onOpenCookies(); }}
              className="sj-footer-link-btn"
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", textAlign: "left", display: "block", textDecoration: "none" }}
            >
              Cookie Policy
            </a>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="mailto:info@safejourney.club">info@safejourney.club</a>
            <a href="/ua">Українська версія</a>
          </div>
        </div>
      </div>
      <div className="sj-footer-bottom">
        <span>© {new Date().getFullYear()} Safe Journey Club</span>
        <a href="/ua" style={{ color: "#94a3b8", marginLeft: 12 }}>UA</a>
        <span>Not financial advice. Not an investment product.</span>
        <span style={{ color: "#64748b" }}>Travel insurance (EU) — Coming soon</span>
      </div>
    </footer>
  );
}

export default function App(): React.JSX.Element {
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(false);
  const [isJoinOpen, setIsJoinOpen] = useState<boolean>(false);
  const [isSignInOpen, setIsSignInOpen] = useState<boolean>(false);
  const [selectedTier, setSelectedTier] = useState<string>("Explorer");
  const [initialModalTab, setInitialModalTab] = useState<"TERMS" | "PRIVACY">("TERMS");
  const [isCookieOpen, setIsCookieOpen] = useState(false);
  const path = window.location.pathname;
useEffect(() => {
  if (path === "/" || path === "" || path === "/esim/order" || path === "/esim/order/") return;
  const checkUrl = () => {
    const hash = window.location.hash;
    if (hash === "#privacy") {
      setInitialModalTab("PRIVACY");
      setIsTermsOpen(true);
    } else if (hash === "#terms") {
      setInitialModalTab("TERMS");
      setIsTermsOpen(true);
    }

    const params = new URLSearchParams(window.location.search);
let changed = false;
if (params.get("join") === "1") {
  setIsJoinOpen(true);
  params.delete("join");
  changed = true;
}
if (params.get("signin") === "1") {
  setIsSignInOpen(true);
  params.delete("signin");
  changed = true;
}
if (changed) {
  const clean = params.toString();
  const newUrl = window.location.pathname + (clean ? `?${clean}` : "") + window.location.hash;
  window.history.replaceState({}, "", newUrl);
}

    if (hash && hash !== "#privacy" && hash !== "#terms") {
      const id = hash.replace("#", "");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  checkUrl();
  window.addEventListener("hashchange", checkUrl);
  return () => window.removeEventListener("hashchange", checkUrl);
}, [path]);

  const handleOpenJoin = (tier: string) => {
    setSelectedTier(tier);
    setIsSignInOpen(false);
    setIsJoinOpen(true);
  };

  const handleOpenTermsDirectly = (tab: "TERMS" | "PRIVACY") => {
    setInitialModalTab(tab);
    setIsTermsOpen(true);
  };
  if (path === "/" || path === "") return <VitrinePage />;
  if (path === "/esim/order" || path === "/esim/order/") return <EsimOrderPage />;
// Сторінка страхування UA — окремий екран, головну не чіпаємо
  if (window.location.pathname === "/insurance-ua") {
    return <InsuranceUaPage />;
  }
  if (window.location.pathname === "/ua") {
    return <UaClubPage />;
  }
  if (path === "/esim" || path === "/esim/") {
    return <EsimPage />;
}
  return (
    <div className="sj-layout">
      <Navbar onJoinClick={handleOpenJoin} onSignInClick={() => setIsSignInOpen(true)} />
      <Hero onJoinClick={handleOpenJoin} />
      <ManifestoSection />
      <EsimSection />
      <SearchAndAISection />
      <main className="sj-main">
        <CryptoTransferSection />
        <BenefitsSection />
        <TravelAccessSection />
        <ClubProgressJar
  showDemoControls={true}
  memberContribution={3}
  memberEligible={true}
/>
        <TiersSection onTierSelect={handleOpenJoin} /> 
        <FutureSection />
      </main>
      
      <Footer
  onOpenTerms={() => handleOpenTermsDirectly("TERMS")}
  onOpenPrivacy={() => handleOpenTermsDirectly("PRIVACY")}
  onOpenCookies={() => setIsCookieOpen(true)}
/>
      
      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} defaultTab={initialModalTab} />
<JoinModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} selectedTier={selectedTier} />
<SignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} onSwitchToJoin={() => handleOpenJoin("Explorer")} />

<CookieBanner onOpenPolicy={() => setIsCookieOpen(true)} />

{isCookieOpen && (
  <div className="sj-modal-overlay" onClick={() => setIsCookieOpen(false)}>
    <div
      className="sj-modal-content"
      onClick={(e) => e.stopPropagation()}
      style={{ maxWidth: 560 }}
    >
      <div className="sj-modal-header">
        <h3>Cookie Policy</h3>
        <button className="sj-modal-close" onClick={() => setIsCookieOpen(false)}>
          &times;
        </button>
      </div>
      <div className="sj-modal-body" style={{ fontSize: 14, lineHeight: 1.6, color: "#a8b2d1" }}>
        <p><strong>Last updated:</strong> October 11, 2026</p>
        <p>Safe Journey Club Limited uses cookies only where needed to run this website.</p>
        <h4>Essential cookies</h4>
        <p>These remember your cookie choice and keep the site working. They cannot be turned off.</p>
        <h4>What we do not do</h4>
        <p>We do not sell your data. We do not use advertising cookies. Analytics, if added later, will be listed here and will be optional.</p>
        <h4>Your choice</h4>
        <p>By clicking Accept on the banner, you agree to essential cookies. You can clear site data in your browser at any time.</p>
        <p>Questions: <a href="mailto:info@safejourney.club" style={{ color: "#c6a15b" }}>info@safejourney.club</a></p>
      </div>
    </div>
  </div>
)}
</div>
);
}

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTier: string;
}

function JoinModal({ isOpen, onClose, selectedTier }: JoinModalProps): React.JSX.Element | null {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [chosenVerification, setChosenVerification] = useState<"SUMSUB" | "WORLD_ID" | "NONE">("NONE");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleVerificationClick = (provider: "SUMSUB" | "WORLD_ID") => {
    setChosenVerification(provider);
    
    // Формуємо тимчасові лінки для тестування (замініть на продуктові після схвалення)
    const url = provider === "SUMSUB" 
      ? "https://sumsub.com"
      : "https://worldcoin.org";

    window.open(url, "_blank", "width=500,height=700,noopener,noreferrer");
    setSubmitted(true);
  };

  return (
    <div className="sj-modal-overlay" onClick={onClose}>
      <div className="sj-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="sj-modal-header">
          <h3>Activate Your {selectedTier} Membership</h3>
          <button className="sj-modal-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="sj-modal-body">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="sj-join-form" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ color: "#8892b0", fontSize: "0.95rem" }}>
                You are creating an account under the <strong>{selectedTier}</strong> tier for <strong>Safe Journey Club</strong>.
              </p>
              
              <div className="sj-input-group">
                <label>Full Name</label>
                <input type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>

              <div className="sj-input-group">
                <label>Email Address</label>
                <input type="email" placeholder="john@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              {selectedTier === "Member" && (
                <>
                  <div style={{ background: "#0d1117", padding: "12px", borderRadius: "8px", border: "1px solid #222733", fontSize: "0.85rem", color: "#a8b2d1", marginBottom: "10px" }}>
                    💳 <strong>Membership Fee: €19/year</strong>. After clicking the button below, you will receive an invoice via Wise to activate your digital premium card.
                  </div>
                  <button type="submit" className="sj-btn primary" style={{ padding: "14px", width: "100%" }}>
                    Proceed to Payment
                  </button>
                </>
              )}

              {selectedTier === "Explorer" && (
                <button type="submit" className="sj-btn primary" style={{ padding: "14px", width: "100%" }}>
                  Create Free Account
                </button>
              )}

              {selectedTier === "Black Circle" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ background: "#0d1117", padding: "12px", borderRadius: "8px", border: "1px solid #222733", fontSize: "0.85rem", color: "#a8b2d1" }}>
                    👑 <strong>Instant Digital ID Verification</strong>. To secure your elite tier, please choose your preferred verification pathway below. No manual video calls required.
                  </div>
                  
                  {/* Варіант 1: Традиційний європейський комплаєнс */}
                  <button 
                    type="button" 
                    className="sj-btn primary" 
                    style={{ padding: "14px", width: "100%" }}
                    onClick={() => handleVerificationClick("SUMSUB")}
                  >
                    Verify via Sumsub (ID / Passport / Diia) →
                  </button>

                  {/* Варіант 2: Сучасна анонімна Web3 верифікація */}
                  <button 
                    type="button" 
                    className="sj-btn ghost" 
                    style={{ padding: "14px", width: "100%", borderColor: "#64ffda", color: "#64ffda" }}
                    onClick={() => handleVerificationClick("WORLD_ID")}
                  >
                    Verify via World ID (Anonymously) 🌐
                  </button>
                </div>
              )}
            </form>
          ) : (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <h4 style={{ color: "#64ffda", fontSize: "1.3rem", marginBottom: "12px" }}>Welcome to the Club, {name}!</h4>
              <p style={{ color: "#a8b2d1", fontSize: "1rem", lineHeight: "1.6" }}>
                {selectedTier === "Member" && "We have generated your invoice. Check your email inbox shortly for the secure Wise activation link. Once paid, your Safe Journey Card will be activated!"}
                {selectedTier === "Explorer" && "Your Free Explorer account is ready. We've sent a temporary login token and access instructions to your email."}
                {selectedTier === "Black Circle" && chosenVerification === "SUMSUB" && "Your identity session has been initialized with Sumsub. Complete the automated document check window to activate your custom Black Card."}
                {selectedTier === "Black Circle" && chosenVerification === "WORLD_ID" && "Your World ID verification request has been securely processed. Once approved on-chain, your custom Black Card will be minted."}
              </p>
              <button className="sj-btn ghost" onClick={onClose} style={{ marginTop: "20px" }}>Close Window</button>
            </div>)}
        </div>
      </div>
    </div>
  );
}

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToJoin: () => void;
}

function SignInModal({ isOpen, onClose, onSwitchToJoin }: SignInModalProps): React.JSX.Element | null {
  if (!isOpen) return null;

  return (
    <div className="sj-modal-overlay" onClick={onClose}>
      <div className="sj-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
        <div className="sj-modal-header">
          <h3>Member Sign In</h3>
          <button className="sj-modal-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="sj-modal-body" style={{ textAlign: "center", padding: "30px 20px" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>🔒</div>
          <h4 style={{ color: "#ffffff", fontSize: "1.2rem", marginBottom: "8px" }}>Portal Under Optimization</h4>
          <p style={{ color: "#a8b2d1", fontSize: "0.95rem", lineHeight: "1.6", marginBottom: "20px" }}>
            The secure dashboard for digital ID, Web3-wallet login (Solana), and card controls is being finalized alongside our regulated partner rollout.
          </p>
          <p style={{ color: "#606a85", fontSize: "0.85rem", marginBottom: "24px" }}>
            If you are a new member, please create an account first to reserve your club tier status.
          </p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <button className="sj-btn primary" onClick={onSwitchToJoin}>
              Create / Activate Account
            </button>
            <button className="sj-btn ghost" onClick={onClose}>
              Back to Overview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
