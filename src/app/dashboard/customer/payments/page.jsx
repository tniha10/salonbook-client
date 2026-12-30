"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export default function PaymentHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");

    apiRequest("/api/payments/me")
      .then((data) => setTransactions(data.transactions))
      .catch((loadError) => setError(loadError.message || "Could not load your payments."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      role="customer"
      title="Payment History"
      subtitle="Payments are recorded only after Stripe confirms them."
    >
      {loading && <Loading text="Loading payments..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}
      {!loading && !error && transactions.length === 0 && (
        <div className="empty-state">No confirmed payments yet.</div>
      )}
      {!loading && !error && transactions.length > 0 && (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Appointment</th>
                  <th>Amount</th>
                  <th>Reference</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id}>
                    <td>{item.serviceName}</td>
                    <td>{formatDate(item.appointmentDate)}</td>
                    <td>{formatPrice(item.amount)} {item.currency?.toUpperCase()}</td>
                    <td className="muted">{item.stripeSessionId.slice(-12)}</td>
                    <td><StatusBadge value={item.status} /></td>
                    <td>{formatDateTime(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
