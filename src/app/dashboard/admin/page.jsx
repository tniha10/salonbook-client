"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/api/admin/stats"), apiRequest("/api/admin/appointments")])
      .then(([statsData, appointmentsData]) => {
        setStats(statsData);
        setAppointments((appointmentsData.appointments || []).slice(0, 6));
      })
      .catch((loadError) => setError(loadError.message || "Failed to load your dashboard."))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Registered customers", value: stats?.customers },
    { label: "Active services", value: stats?.activeServices },
    { label: "Appointment requests", value: stats?.appointments },
    { label: "Pending appointments", value: stats?.pending },
    { label: "Confirmed appointments", value: stats?.confirmed },
    { label: "Successful payments", value: stats?.successfulPayments },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Overview"
      subtitle="Everything happening at your salon at a glance."
    >
      {error && <div className="form-error">{error}</div>}
      {loading && <Loading text="Loading dashboard..." />}
      {!loading && (
        <>
          <div className="stats-grid">
            {cards.map((card) => (
              <div className="stat-card" key={card.label}>
                <p className="stat-label">{card.label}</p>
                <p className="stat-value">{card.value || 0}</p>
              </div>
            ))}
          </div>

          <div className="panel">
            <h2 style={{ fontSize: "1.3rem" }}>Latest appointment requests</h2>
            {appointments.length === 0 ? (
              <div className="empty-state">No appointments yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((item) => (
                      <tr key={item.id}>
                        <td>{item.customer?.name || "Customer"}</td>
                        <td>{item.service?.serviceName || "Service"}</td>
                        <td>{formatDate(item.appointmentDate)}</td>
                        <td><StatusBadge value={item.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
