import { useEffect, useState } from "react";

interface OrderStatus {
  paymentStatus: string;
  fulfillmentStatus: string;
}

export default function EsimOrderPage() {
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const orderId = new URLSearchParams(window.location.search).get("order");

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    let checks = 0;
    async function check() {
      try {
        const saved = JSON.parse(sessionStorage.getItem("safejourney-esim-checkout-request") || "null") as { requestId?: string } | null;
        if (!orderId || !saved?.requestId) throw new Error("Order details are unavailable in this browser. Contact support to check your purchase.");
        const response = await fetch("/api/esim/order-status", {
          method: "POST", cache: "no-store", signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, requestId: saved.requestId })
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error("Unable to verify order status. Please try again or contact support.");
        if (controller.signal.aborted) return;
        setStatus(data);
        setError("");
        if (++checks < 30 && data.fulfillmentStatus !== "completed" && data.fulfillmentStatus !== "review_required" && !["failed", "cancelled", "refunded"].includes(data.paymentStatus)) {
          timer = window.setTimeout(check, 4000);
        }
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Unable to check order.");
      }
    }
    void check();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [orderId, attempt]);

  const paid = status?.paymentStatus === "paid";
  const complete = paid && status?.fulfillmentStatus === "completed";
  const review = status?.fulfillmentStatus === "review_required";
  const message = complete ? "Your eSIM purchase is complete. Check your email for installation instructions." : review ? "Your order requires manual verification. Please contact support. Do not pay again." : paid ? "Payment confirmed. Your eSIM is being prepared." : status && status.paymentStatus !== "pending" ? `Payment status: ${status.paymentStatus}. Contact support before paying again.` : "Waiting for payment confirmation. Do not pay again while your order is being checked.";
  return (
    <div className="sj-layout">
      <main className="sj-section" style={{ maxWidth: 620, margin: "60px auto", padding: 24 }}>
        <a href="/" style={{ color: "inherit" }}>Safe Journey Club</a>
        <h1>eSIM order status</h1>
        <div role="status" style={{ background: "#0f172a", color: "#e2e8f0", padding: 24, borderRadius: 16 }}>
          <h2>{complete ? "Purchase complete" : paid ? "Payment confirmed" : "Order verification"}</h2>
          <p>{error || message}</p>
          {orderId && <p style={{ overflowWrap: "anywhere", fontSize: 13 }}>Order reference: {orderId}</p>}
          <button className="sj-btn primary" onClick={() => setAttempt(n => n + 1)}>Refresh status</button>
          <p><a href="mailto:info@safejourney.club" style={{ color: "#5eead4" }}>Contact support</a></p>
        </div>
        <p><a href="/esim">Back to eSIM plans</a></p>
      </main>
    </div>
  );
}