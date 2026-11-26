"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/admin/transactions");
      setTransactions(data.transactions || []);
    } catch (loadError) {
      setError(loadError.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const totalPaid = transactions
    .filter((transaction) => transaction.status === "paid")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  return (
    <DashboardLayout
      role="admin"
      title="Transactions"
      subtitle="Payment records confirmed by Stripe webhooks."
    >
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Transactions</span>
          <strong className="stat-value">{transactions.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Paid</span>
          <strong className="stat-value">{formatPrice(totalPaid)}</strong>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <Loading text="Loading transactions..." />
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <h3>No transactions yet</h3>
          <p>Confirmed payments will appear here automatically.</p>
        </div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Session</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Appointment Date</th>
                  <th>Amount</th>
                  <th>Currency</th>
                  <th>Status</th>
                  <th>Transaction Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <strong title={transaction.stripeSessionId}>
                        {transaction.stripeSessionId
                          ? `${transaction.stripeSessionId.slice(0, 12)}...`
                          : "-"}
                      </strong>
                    </td>
                    <td>
                      <strong>{transaction.customerName || "Customer"}</strong>
                      <div className="muted">{transaction.customerEmail || "-"}</div>
                    </td>
                    <td>{transaction.serviceName || "Service"}</td>
                    <td>
                      <strong>{formatDate(transaction.appointmentDate)}</strong>
                      <div className="muted">{transaction.appointmentTime || "-"}</div>
                    </td>
                    <td>
                      <strong>{formatPrice(transaction.amount)}</strong>
                    </td>
                    <td>{String(transaction.currency || "usd").toUpperCase()}</td>
                    <td>
                      <StatusBadge value={transaction.status} />
                    </td>
                    <td>{formatDateTime(transaction.createdAt)}</td>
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
