"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function PaymentSuccessPage() {
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id");

    if (!sessionId) {
      setError("No payment session was found in the link.");
      setLoading(false);
      return;
    }

    // Read-only check. The verified Stripe webhook is the only thing that
    // changes the appointment's payment status in the database.
    apiRequest(`/api/payments/session/${sessionId}`)
      .then((data) => setPayment(data))
      .catch((loadError) => setError(loadError.message || "Could not verify this payment."))
      .finally(() => setLoading(false));
  }, []);

  const paid = payment?.paymentStatus === "paid";

  return (
    <DashboardLayout
      role="customer"
      title="Payment Status"
      subtitle="Stripe payment verification."
    >
      <div className="form-card narrow-card">
        {loading ? (
          <Loading text="Checking your payment..." />
        ) : error ? (
          <>
            <div className="notice-icon notice-icon-error">!</div>
            <h2>We could not verify this payment</h2>
            <p className="muted">{error}</p>
            <Link className="btn btn-primary" href="/dashboard/customer/appointments">
              View My Appointments
            </Link>
          </>
        ) : (
          <>
            <div className="notice-icon">{paid ? "✓" : "…"}</div>
            <h2>{paid ? "Payment successful!" : "Payment is processing"}</h2>
            <p className="muted">
              {paid
                ? "Your payment has been confirmed by Stripe. Your appointment will show as paid."
                : "Stripe has not confirmed the payment yet. It will update automatically after the webhook arrives."}
            </p>

            {payment && (
              <div className="detail-list">
                <div>
                  <span>Checkout session</span>
                  <strong>{payment.id}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{paid ? "Paid" : payment.paymentStatus || "Pending"}</strong>
                </div>
                {payment.amountTotal != null && (
                  <div>
                    <span>Amount</span>
                    <strong>
                      {formatPrice(payment.amountTotal / 100)} {String(payment.currency || "usd").toUpperCase()}
                    </strong>
                  </div>
                )}
              </div>
            )}

            <div className="button-row">
              <Link className="btn btn-primary" href="/dashboard/customer/appointments">
                View My Appointments
              </Link>
              <Link className="btn btn-secondary" href="/services">
                Browse More Services
              </Link>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
