"use client";

import { useEffect, useState } from "react";

export default function DemoPage() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function createDemo() {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: "Summit Plumbing Co.",
          business_email: "demo@quotelock.app",
          client_name: "Sarah Johnson",
          client_email: "sarah@example.com",
          client_phone: "(555) 123-4567",
          title: "Master Bathroom Renovation — Plumbing Package",
          description: "Complete plumbing work for master bathroom remodel including fixture replacement, pipe rerouting, and water heater upgrade.",
          expires_hours: 2,
          line_items: [
            { description: "Remove existing fixtures (toilet, vanity, shower valve)", quantity: 1, unit_price: 450, unit: "lot" },
            { description: "Rough-in plumbing for new double vanity", quantity: 1, unit_price: 1200, unit: "lot" },
            { description: "Install new shower valve and diverter (Moen S-Series)", quantity: 1, unit_price: 680, unit: "each" },
            { description: "Reroute hot water line for rain showerhead", quantity: 12, unit_price: 45, unit: "lnft" },
            { description: "Install Toto Drake toilet", quantity: 1, unit_price: 350, unit: "each" },
            { description: "Tankless water heater upgrade (Rinnai RU199)", quantity: 1, unit_price: 2800, unit: "each" },
            { description: "Permit fees and inspection coordination", quantity: 1, unit_price: 275, unit: "lot" },
          ],
        }),
      });
      const data = await res.json();
      if (data.quote?.token) {
        setToken(data.quote.token);
      }
      setLoading(false);
    }
    createDemo();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-500">Creating demo quote...</p>
        </div>
      </div>
    );
  }

  if (token) {
    if (typeof window !== "undefined") {
      window.location.href = `/quote/${token}`;
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-500">Failed to create demo. Please try again.</p>
    </div>
  );
}
