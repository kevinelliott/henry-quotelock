"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  unit: string;
  sort_order: number;
  client_decision: string;
}

interface Quote {
  id: string;
  token: string;
  client_name: string;
  client_email: string;
  title: string;
  description: string;
  status: string;
  expires_at: string;
  accepted_at: string | null;
  client_signature: string | null;
  created_at: string;
  business_id: string;
}

interface Business {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  license_number: string | null;
}

export default function QuotePage() {
  const params = useParams();
  const token = params.token as string;

  const [quote, setQuote] = useState<Quote | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [items, setItems] = useState<LineItem[]>([]);
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [signature, setSignature] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [expired, setExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [urgency, setUrgency] = useState<"normal" | "warning" | "critical">("normal");

  const loadQuote = useCallback(async () => {
    const { data: q } = await supabase
      .from("quotes")
      .select("*")
      .eq("token", token)
      .single();

    if (!q) return;
    setQuote(q);

    const { data: biz } = await supabase
      .from("businesses")
      .select("*")
      .eq("id", q.business_id)
      .single();
    setBusiness(biz);

    const { data: li } = await supabase
      .from("line_items")
      .select("*")
      .eq("quote_id", q.id)
      .order("sort_order");
    setItems(li || []);

    // Initialize decisions
    const d: Record<string, string> = {};
    (li || []).forEach((item: LineItem) => {
      d[item.id] = item.client_decision || "pending";
    });
    setDecisions(d);

    // Track view
    await supabase.from("quote_views").insert({
      quote_id: q.id,
      ip_address: "client",
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "",
    });

    setLoading(false);
  }, [token]);

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  // Countdown timer
  useEffect(() => {
    if (!quote) return;
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(quote.expires_at).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft("EXPIRED");
        clearInterval(interval);
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      if (diff < 3600000) setUrgency("critical");
      else if (diff < 86400000) setUrgency("warning");
      else setUrgency("normal");

      setTimeLeft(
        days > 0
          ? `${days}d ${hours}h ${mins}m ${secs}s`
          : hours > 0
          ? `${hours}h ${mins}m ${secs}s`
          : `${mins}m ${secs}s`
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [quote]);

  const setDecision = (itemId: string, decision: string) => {
    setDecisions((prev) => ({ ...prev, [itemId]: decision }));
  };

  const allDecided = Object.values(decisions).every((d) => d !== "pending");
  const acceptedTotal = items
    .filter((item) => decisions[item.id] === "accepted")
    .reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const handleSubmit = async () => {
    if (!quote || !signature.trim() || !allDecided) return;
    setSubmitting(true);

    const res = await fetch(`/api/quotes/${quote.id}/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decisions, signature }),
    });

    if (res.ok) {
      setSubmitted(true);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading quote...</div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Quote Not Found</h1>
          <p className="text-gray-500">This quote link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  if (quote.status !== "pending" || submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-lg w-full text-center">
          <div className="text-5xl mb-4">
            {quote.status === "accepted" || submitted ? "✅" : quote.status === "declined" ? "❌" : "⏰"}
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {quote.status === "accepted" || submitted
              ? "Quote Accepted!"
              : quote.status === "declined"
              ? "Quote Declined"
              : "Quote Expired"}
          </h1>
          <p className="text-gray-500">
            {quote.status === "accepted" || submitted
              ? `Thank you, ${quote.client_name}. Your price of $${acceptedTotal.toLocaleString()} has been locked in.`
              : quote.status === "expired"
              ? "This quote has expired. Contact the business for updated pricing."
              : `This quote has been ${quote.status}.`}
          </p>
          {(quote.status === "accepted" || submitted) && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
              <strong>Signed by:</strong> {quote.client_signature || signature}<br />
              <strong>Date:</strong> {new Date(quote.accepted_at || new Date().toISOString()).toLocaleString()}<br />
              <strong>Reference:</strong> {quote.id.slice(0, 8).toUpperCase()}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Timer Bar */}
        <div
          className={`rounded-t-2xl px-6 py-4 flex items-center justify-between ${
            urgency === "critical"
              ? "bg-red-600 text-white animate-pulse"
              : urgency === "warning"
              ? "bg-amber-500 text-white"
              : "bg-blue-600 text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">⏱️</span>
            <span className="font-medium">
              {expired ? "This quote has expired" : "Price guaranteed for:"}
            </span>
          </div>
          <div className="font-mono text-2xl font-bold">{timeLeft}</div>
        </div>

        {/* Quote Content */}
        <div className="bg-white rounded-b-2xl shadow-lg">
          {/* Header */}
          <div className="p-6 border-b">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{quote.title}</h1>
                {quote.description && <p className="text-gray-500 mt-1">{quote.description}</p>}
              </div>
              <div className="text-right text-sm text-gray-500">
                <div>Quote #{quote.id.slice(0, 8).toUpperCase()}</div>
                <div>{new Date(quote.created_at).toLocaleDateString()}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <div>
                <span className="text-gray-500">From:</span>{" "}
                <strong className="text-gray-800">{business?.name}</strong>
                {business?.license_number && (
                  <span className="text-gray-400 ml-2">Lic# {business.license_number}</span>
                )}
              </div>
              <div>
                <span className="text-gray-500">To:</span>{" "}
                <strong className="text-gray-800">{quote.client_name}</strong>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Line Items — Review Each One</h2>
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`border rounded-xl p-4 transition-all ${
                    decisions[item.id] === "accepted"
                      ? "border-green-300 bg-green-50"
                      : decisions[item.id] === "declined"
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-medium text-gray-800">{item.description}</div>
                      <div className="text-sm text-gray-500">
                        {item.quantity} {item.unit} × ${Number(item.unit_price).toFixed(2)}
                      </div>
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                      ${(item.quantity * item.unit_price).toFixed(2)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDecision(item.id, "accepted")}
                      disabled={expired}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        decisions[item.id] === "accepted"
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-green-100"
                      }`}
                    >
                      ✅ Accept
                    </button>
                    <button
                      onClick={() => setDecision(item.id, "declined")}
                      disabled={expired}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        decisions[item.id] === "declined"
                          ? "bg-red-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-red-100"
                      }`}
                    >
                      ❌ Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="px-6 py-4 bg-gray-50 border-t">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">Accepted Total</div>
                <div className="text-3xl font-bold text-gray-800">
                  ${acceptedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {items.filter((i) => decisions[i.id] === "accepted").length} of {items.length} items accepted
              </div>
            </div>
          </div>

          {/* Signature */}
          {allDecided && !expired && (
            <div className="p-6 border-t">
              <h2 className="font-semibold text-gray-800 mb-3">Digital Signature</h2>
              <p className="text-sm text-gray-500 mb-4">
                By signing below, you agree to the accepted line items at the quoted prices. 
                This constitutes a legally binding authorization.
              </p>
              <input
                type="text"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Type your full legal name"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:border-blue-500 focus:outline-none"
              />
              <button
                onClick={handleSubmit}
                disabled={!signature.trim() || submitting}
                className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-300 text-white py-4 rounded-lg font-semibold text-lg transition-all"
              >
                {submitting ? "Submitting..." : `Lock In Price — $${acceptedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              </button>
              <p className="text-xs text-gray-400 mt-2 text-center">
                Your IP address and timestamp will be recorded for verification.
              </p>
            </div>
          )}

          {!allDecided && !expired && (
            <div className="p-6 border-t text-center text-gray-400 text-sm">
              Accept or decline all {items.length} items to continue
            </div>
          )}

          {expired && (
            <div className="p-6 border-t text-center">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                ⏰ This quote has expired. Contact {business?.name} for updated pricing.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-6">
          Powered by <a href="/" className="text-blue-500 hover:underline">QuoteLock</a> — Professional quotes that close deals
        </div>
      </div>
    </div>
  );
}
