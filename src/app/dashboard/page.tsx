"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface LineItemInput {
  description: string;
  quantity: number;
  unit_price: number;
  unit: string;
}

interface QuoteData {
  id: string;
  token: string;
  title: string;
  client_name: string;
  client_email: string;
  status: string;
  expires_at: string;
  created_at: string;
  line_items: { quantity: number; unit_price: number; client_decision: string }[];
}

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [quotes, setQuotes] = useState<QuoteData[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expiresHours, setExpiresHours] = useState(72);
  const [lineItems, setLineItems] = useState<LineItemInput[]>([
    { description: "", quantity: 1, unit_price: 0, unit: "each" },
  ]);
  const [creating, setCreating] = useState(false);
  const [createdToken, setCreatedToken] = useState("");

  const loadQuotes = useCallback(async () => {
    const res = await fetch(`/api/quotes?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    setQuotes(data.quotes || []);
  }, [email]);

  useEffect(() => {
    if (loggedIn) loadQuotes();
  }, [loggedIn, loadQuotes]);

  const addLineItem = () => {
    setLineItems([...lineItems, { description: "", quantity: 1, unit_price: 0, unit: "each" }]);
  };

  const updateLineItem = (index: number, field: string, value: string | number) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length > 1) setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const total = lineItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const handleCreate = async () => {
    setCreating(true);
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_name: businessName,
        business_email: email,
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone,
        title,
        description,
        expires_hours: expiresHours,
        line_items: lineItems.filter((i) => i.description && i.unit_price > 0),
      }),
    });
    const data = await res.json();
    if (data.quote?.token) {
      setCreatedToken(data.quote.token);
      loadQuotes();
    }
    setCreating(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted": return "bg-green-100 text-green-700";
      case "declined": return "bg-red-100 text-red-700";
      case "expired": return "bg-gray-100 text-gray-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">QL</div>
            <span className="text-xl font-bold text-gray-800">QuoteLock</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome back</h1>
          <p className="text-gray-500 mb-6">Enter your business email to access your dashboard.</p>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business name"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-3 focus:border-blue-500 focus:outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Business email"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-4 focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={() => email && businessName && setLoggedIn(true)}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg font-semibold"
          >
            Enter Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">QL</div>
                <span className="text-xl font-bold text-gray-800">QuoteLock</span>
              </div>
            </Link>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600">{businessName}</span>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + New Quote
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Quotes", value: quotes.length, color: "text-gray-800" },
            { label: "Pending", value: quotes.filter((q) => q.status === "pending" && !isExpired(q.expires_at)).length, color: "text-amber-600" },
            { label: "Accepted", value: quotes.filter((q) => q.status === "accepted").length, color: "text-green-600" },
            {
              label: "Total Revenue",
              value: "$" + quotes
                .filter((q) => q.status === "accepted")
                .reduce((sum, q) => sum + (q.line_items || []).filter((i) => i.client_decision === "accepted").reduce((s, i) => s + i.quantity * i.unit_price, 0), 0)
                .toLocaleString(),
              color: "text-blue-600",
            },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl border p-4">
              <div className="text-sm text-gray-500">{stat.label}</div>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Create Quote Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
              {createdToken ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🔒</div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Quote Created!</h2>
                  <p className="text-gray-500 mb-4">Share this link with your client:</p>
                  <div className="bg-gray-50 border rounded-lg p-4 mb-6">
                    <code className="text-blue-600 text-sm break-all">
                      {typeof window !== "undefined" ? window.location.origin : ""}/quote/{createdToken}
                    </code>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/quote/${createdToken}`);
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg mr-3"
                  >
                    Copy Link
                  </button>
                  <button
                    onClick={() => { setShowCreate(false); setCreatedToken(""); setClientName(""); setClientEmail(""); setClientPhone(""); setTitle(""); setDescription(""); setLineItems([{ description: "", quantity: 1, unit_price: 0, unit: "each" }]); }}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Create New Quote</h2>
                    <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                  </div>

                  {/* Client Info */}
                  <div className="space-y-3 mb-6">
                    <h3 className="font-medium text-gray-700 text-sm">Client Information</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client name *" className="border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                      <input value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="Client email *" className="border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                    </div>
                    <input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="Client phone (optional)" className="w-full border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                  </div>

                  {/* Quote Details */}
                  <div className="space-y-3 mb-6">
                    <h3 className="font-medium text-gray-700 text-sm">Quote Details</h3>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quote title (e.g. 'Kitchen Renovation') *" className="w-full border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)" rows={2} className="w-full border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none" />
                    <div>
                      <label className="text-sm text-gray-500">Price expires in:</label>
                      <select value={expiresHours} onChange={(e) => setExpiresHours(Number(e.target.value))} className="ml-2 border rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none">
                        <option value={24}>24 hours</option>
                        <option value={48}>48 hours</option>
                        <option value={72}>72 hours (default)</option>
                        <option value={120}>5 days</option>
                        <option value={168}>7 days</option>
                      </select>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="mb-6">
                    <h3 className="font-medium text-gray-700 text-sm mb-3">Line Items</h3>
                    <div className="space-y-3">
                      {lineItems.map((item, i) => (
                        <div key={i} className="flex gap-2 items-start">
                          <input value={item.description} onChange={(e) => updateLineItem(i, "description", e.target.value)} placeholder="Description" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
                          <input type="number" value={item.quantity || ""} onChange={(e) => updateLineItem(i, "quantity", Number(e.target.value))} placeholder="Qty" className="w-16 border rounded-lg px-2 py-2 text-sm text-center focus:border-blue-500 focus:outline-none" />
                          <input type="number" value={item.unit_price || ""} onChange={(e) => updateLineItem(i, "unit_price", Number(e.target.value))} placeholder="Price" className="w-24 border rounded-lg px-2 py-2 text-sm focus:border-blue-500 focus:outline-none" />
                          <select value={item.unit} onChange={(e) => updateLineItem(i, "unit", e.target.value)} className="w-20 border rounded-lg px-1 py-2 text-sm focus:border-blue-500 focus:outline-none">
                            <option value="each">each</option>
                            <option value="hour">hour</option>
                            <option value="sqft">sq ft</option>
                            <option value="lnft">ln ft</option>
                            <option value="lot">lot</option>
                          </select>
                          {lineItems.length > 1 && (
                            <button onClick={() => removeLineItem(i)} className="text-red-400 hover:text-red-600 py-2">✕</button>
                          )}
                        </div>
                      ))}
                    </div>
                    <button onClick={addLineItem} className="mt-2 text-blue-600 hover:text-blue-500 text-sm font-medium">
                      + Add Line Item
                    </button>
                  </div>

                  {/* Total & Submit */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-500">Quote Total:</span>
                      <span className="text-2xl font-bold text-gray-800">${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <button
                      onClick={handleCreate}
                      disabled={!clientName || !clientEmail || !title || lineItems.every((i) => !i.description) || creating}
                      className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold"
                    >
                      {creating ? "Creating..." : "Create & Get Share Link"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Quotes List */}
        <div className="bg-white rounded-xl border">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-gray-800">Your Quotes</h2>
          </div>
          {quotes.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <div className="text-4xl mb-3">📋</div>
              <p>No quotes yet. Create your first one!</p>
            </div>
          ) : (
            <div className="divide-y">
              {quotes.map((q) => {
                const qTotal = (q.line_items || []).reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
                const timeLeft = new Date(q.expires_at).getTime() - Date.now();
                const hoursLeft = Math.max(0, Math.floor(timeLeft / 3600000));

                return (
                  <div key={q.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <div className="font-medium text-gray-800">{q.title}</div>
                      <div className="text-sm text-gray-500">{q.client_name} · {q.client_email}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold text-gray-800">${qTotal.toLocaleString()}</div>
                        <div className="text-xs text-gray-400">
                          {q.status === "pending" && !isExpired(q.expires_at)
                            ? `${hoursLeft}h remaining`
                            : isExpired(q.expires_at) && q.status === "pending"
                            ? "Expired"
                            : new Date(q.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(isExpired(q.expires_at) && q.status === "pending" ? "expired" : q.status)}`}>
                        {isExpired(q.expires_at) && q.status === "pending" ? "Expired" : q.status}
                      </span>
                      <a
                        href={`/quote/${q.token}`}
                        target="_blank"
                        className="text-blue-600 hover:text-blue-500 text-sm"
                      >
                        View →
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
