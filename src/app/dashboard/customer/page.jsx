"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function CustomerOverview() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/api/customer/stats"), apiRequest("/api/appointments/me")])
      .then(([statsData, appointmentsData]) => {
        setStats(statsData);
        setAppointments((appointmentsData.appointments || []).slice(0, 5));
      })
      .catch((loadError) => setError(loadError.message || "Failed to load your dashboard."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      role="customer"
      title="Overview"
      subtitle="A quick look at your appointment activity."
    >
      {error && <div className="form-error">{error}</div>}

      {loading && <Loading text="Loading dashboard..." />}

      {!loading && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <p className="stat-label">Total requests</p>
              <p className="stat-value">{stats?.total || 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Pending</p>
              <p className="stat-value">{stats?.pending || 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Confirmed</p>
              <p className="stat-value">{stats?.confirmed || 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Cancelled</p>
              <p className="stat-value">{stats?.cancelled || 0}</p>
            </div>
          </div>

          <div className="panel">
            <div className="dashboard-topbar">
              <h2 style={{ fontSize: "1.3rem" }}>Recent appointments</h2>
              <Link href="/services" className="btn btn-primary btn-small">
                Book a service
              </Link>
            </div>

            {appointments.length === 0 ? (
              <div className="empty-state">You have no appointments yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((item) => (
                      <tr key={item.id}>
                        <td>{item.service?.serviceName || "Service"}</td>
                        <td>{formatDate(item.appointmentDate)}</td>
                        <td>{item.timeSlot}</td>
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
