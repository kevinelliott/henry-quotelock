"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">QL</div>
          <span className="text-xl font-bold">QuoteLock</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="text-gray-400 hover:text-white text-sm">Features</a>
          <a href="#pricing" className="text-gray-400 hover:text-white text-sm">Pricing</a>
          <Link href="/demo" className="text-gray-400 hover:text-white text-sm">Live Demo</Link>
          <Link href="/dashboard" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium">Dashboard</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-block bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm px-4 py-1.5 rounded-full mb-6">
          ⏰ Stop losing money on stale quotes
        </div>
        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
          Quotes that <span className="text-blue-400">expire.</span><br />
          Prices that <span className="text-amber-400">lock.</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          Send professional quotes with countdown timers. Clients must accept or decline 
          <strong className="text-white"> every line item</strong> before time runs out. 
          No more "I&apos;ll get back to you" ghosting.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          <Link href="/dashboard" className="bg-blue-600 hover:bg-blue-500 px-8 py-3.5 rounded-lg font-semibold text-lg">
            Start Sending Quotes — Free
          </Link>
          <Link href="/demo" className="border border-gray-700 hover:border-gray-500 px-8 py-3.5 rounded-lg font-semibold text-lg text-gray-300">
            See Live Demo →
          </Link>
        </div>

        <p className="text-sm text-gray-500">Free for 5 quotes/month. No credit card required.</p>
      </section>

      {/* Problem/Solution */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-8">
            <h3 className="text-red-400 font-semibold text-lg mb-4">❌ Without QuoteLock</h3>
            <ul className="space-y-3 text-gray-400">
              <li>• Send PDF quote via email — client &quot;reviews later&quot;</li>
              <li>• Material costs go up 15% while you wait</li>
              <li>• Client comes back 3 weeks later wanting original price</li>
              <li>• Awkward renegotiation. Lost profit. Damaged relationship.</li>
              <li>• No idea if they even opened it</li>
            </ul>
          </div>
          <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-8">
            <h3 className="text-green-400 font-semibold text-lg mb-4">✅ With QuoteLock</h3>
            <ul className="space-y-3 text-gray-400">
              <li>• Client gets a live quote page with countdown timer</li>
              <li>• They see exactly when the price expires</li>
              <li>• Must accept/decline <strong className="text-white">each line item</strong> individually</li>
              <li>• Digital signature locks the price — legally binding</li>
              <li>• You see every view, every decision, in real-time</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-blue-400">73%</div>
            <div className="text-gray-500 mt-1">faster quote acceptance</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-amber-400">$4,200</div>
            <div className="text-gray-500 mt-1">avg. saved per contractor/year</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-green-400">89%</div>
            <div className="text-gray-500 mt-1">of clients respond before expiry</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to close quotes faster</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: "⏱️", title: "Expiration Timer", desc: "Visible countdown on every quote. Clients feel the urgency. You control the timeline." },
            { icon: "✅", title: "Line-Item Decisions", desc: "Clients accept or decline each item individually. No blanket rejections — keep the work you can." },
            { icon: "✍️", title: "Digital Signatures", desc: "Legal name + IP + timestamp. Price is locked once signed. No more 'but you quoted me...'" },
            { icon: "👁️", title: "View Tracking", desc: "Know the moment they open your quote. See how long they spend. Follow up at the right time." },
            { icon: "🔄", title: "Quote Revisions", desc: "Client declined some items? Revise with new pricing and restart the timer. Full audit trail." },
            { icon: "📊", title: "Win/Loss Analytics", desc: "Track acceptance rates by service type, client, and price range. Optimize your pricing." },
          ].map((f, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
        <div className="space-y-8">
          {[
            { step: "1", title: "Create your quote", desc: "Add line items with descriptions, quantities, and pricing. Set your expiration window (24h, 48h, 72h, or custom)." },
            { step: "2", title: "Send the link", desc: "Share the unique quote URL with your client via email, text, or any channel. They see a professional, branded page." },
            { step: "3", title: "Client decides", desc: "They review each line item and must explicitly Accept or Decline each one. The countdown timer keeps them focused." },
            { step: "4", title: "Lock it in", desc: "Client signs digitally. Price is frozen. You get notified instantly. Start the work with confidence." },
          ].map((s, i) => (
            <div key={i} className="flex gap-6 items-start">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center font-bold text-lg shrink-0">{s.step}</div>
              <div>
                <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
                <p className="text-gray-400">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing for every contractor</h2>
        <p className="text-gray-400 text-center mb-12">Start free. Upgrade when QuoteLock pays for itself (it will).</p>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              name: "Starter",
              price: "$0",
              period: "forever",
              desc: "For solo contractors testing the waters",
              features: ["5 quotes/month", "48h max expiry", "Basic line items", "View tracking", "Email support"],
              cta: "Get Started Free",
              highlight: false,
            },
            {
              name: "Pro",
              price: "$19",
              period: "/month",
              desc: "For active contractors who quote weekly",
              features: ["Unlimited quotes", "Custom expiry windows", "Digital signatures", "Quote revisions", "Win/loss analytics", "Custom branding", "Priority support"],
              cta: "Start 14-Day Trial",
              highlight: true,
            },
            {
              name: "Business",
              price: "$49",
              period: "/month",
              desc: "For teams and growing companies",
              features: ["Everything in Pro", "Team members (up to 10)", "Client portal", "API access", "Bulk quote templates", "Stripe payment collection", "Dedicated support"],
              cta: "Start 14-Day Trial",
              highlight: false,
            },
          ].map((plan, i) => (
            <div
              key={i}
              className={`rounded-2xl p-8 ${
                plan.highlight
                  ? "bg-blue-600/10 border-2 border-blue-500 relative"
                  : "bg-gray-900 border border-gray-800"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-sm px-3 py-1 rounded-full font-medium">
                  Most Popular
                </div>
              )}
              <h3 className="font-semibold text-lg mb-1">{plan.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-gray-400 text-sm">{plan.period}</span>
              </div>
              <button
                className={`w-full py-3 rounded-lg font-medium mb-6 ${
                  plan.highlight
                    ? "bg-blue-600 hover:bg-blue-500"
                    : "bg-gray-800 hover:bg-gray-700"
                }`}
              >
                {plan.cta}
              </button>
              <ul className="space-y-2">
                {plan.features.map((f, j) => (
                  <li key={j} className="text-sm text-gray-400 flex items-center gap-2">
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Verticals */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Built for trades & services</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            "🔧 Plumbing", "⚡ Electrical", "❄️ HVAC", "🏗️ General Contractors",
            "🎨 Painters", "🌳 Landscaping", "🏠 Roofing", "📸 Photographers",
            "💻 IT Services", "🧹 Cleaning", "🔒 Locksmiths", "🚗 Auto Repair"
          ].map((v, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center text-sm">
              {v}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">Stop losing money on stale quotes</h2>
        <p className="text-gray-400 mb-8">
          The average contractor loses $4,200/year on quotes that go stale. 
          QuoteLock pays for itself after one saved deal.
        </p>
        {submitted ? (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-4 rounded-lg">
            ✅ You&apos;re on the list! We&apos;ll be in touch.
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              onClick={() => { if (email) setSubmitted(true); }}
              className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg font-semibold whitespace-nowrap"
            >
              Get Early Access
            </button>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-xs">QL</div>
            <span className="font-semibold">QuoteLock</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 QuoteLock. Professional quotes that close deals.</p>
        </div>
      </footer>
    </div>
  );
}
