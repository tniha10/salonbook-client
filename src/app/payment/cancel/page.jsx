"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id");

  return (
    <DashboardLayout
      role="customer"
      title="Payment Cancelled"
      subtitle="No payment was taken."
    >
      <div className="form-card narrow-card">
        <div className="notice-icon notice-icon-error">×</div>
        <h2>Payment was cancelled</h2>
        <p className="muted">
          {appointmentId
            ? `Payment for appointment ${appointmentId} was cancelled. `
            : ""}
          You can return to your appointments and try again whenever you are ready. Nothing has
          been charged.
        </p>
        <div className="button-row">
          <Link className="btn btn-primary" href="/dashboard/customer/appointments">
            Back to My Appointments
          </Link>
          <Link className="btn btn-secondary" href="/services">
            Browse Services
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="container section-tight">Loading payment status...</div>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
