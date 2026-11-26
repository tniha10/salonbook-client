"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export default function ManageAppointments() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    apiRequest("/api/admin/appointments")
      .then((data) => setAppointments(data.appointments))
      .catch((loadError) => setError(loadError.message || "Could not load appointments."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function confirm(id) {
    try {
      setBusyId(id);
      await apiRequest(`/api/admin/appointments/${id}/confirm`, { method: "PATCH" });
      toast("Appointment confirmed.");
      load();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusyId("");
    }
  }

  async function cancel() {
    if (!cancelTarget) return;
    try {
      setBusyId(cancelTarget.id);
      await apiRequest(`/api/admin/appointments/${cancelTarget.id}/cancel`, { method: "PATCH" });
      toast("Appointment cancelled.");
      setCancelTarget(null);
      load();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardLayout
      role="admin"
      title="Manage Appointments"
      subtitle="Review requests and update their status."
    >
      {loading && <Loading text="Loading appointments..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">No appointment requests yet.</div>
      )}
      {!loading && !error && appointments.length > 0 && (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date / Time</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Requested</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((item) => (
                  <tr key={item.id}>
                    <td>{item.customer?.name || "Customer"}</td>
                    <td>{item.service?.serviceName || "Service"}</td>
                    <td>{formatDate(item.appointmentDate)}<br /><span className="muted">{item.timeSlot}</span></td>
                    <td>{formatPrice(item.servicePrice)}</td>
                    <td><StatusBadge value={item.status} /></td>
                    <td><StatusBadge value={item.paymentStatus} /></td>
                    <td>{formatDateTime(item.createdAt)}</td>
                    <td>
                      <div className="action-row">
                        <button className="btn btn-outline btn-small" onClick={() => setDetail(item)}>
                          Details
                        </button>
                        {item.status === "pending" && (
                          <button
                            className="btn btn-primary btn-small"
                            onClick={() => confirm(item.id)}
                            disabled={busyId === item.id}
                          >
                            Confirm
                          </button>
                        )}
                        {["pending", "confirmed"].includes(item.status) && (
                          <button
                            className="btn btn-danger btn-small"
                            onClick={() => setCancelTarget(item)}
                            disabled={busyId === item.id}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        message="The customer will no longer be able to pay for this appointment."
        confirmText="Cancel appointment"
        onConfirm={cancel}
        onCancel={() => setCancelTarget(null)}
      />

      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>Appointment details</h3>
            <p><strong>Customer:</strong> {detail.customer?.name} ({detail.customer?.email})</p>
            <p><strong>Service:</strong> {detail.service?.serviceName}</p>
            <p><strong>Category:</strong> {detail.service?.category}</p>
            <p><strong>Date and time:</strong> {formatDate(detail.appointmentDate)} at {detail.timeSlot}</p>
            <p><strong>Message:</strong> {detail.message || "None"}</p>
            <p><strong>Price:</strong> {formatPrice(detail.servicePrice)}</p>
            <p><strong>Appointment status:</strong> <StatusBadge value={detail.status} /></p>
            <p><strong>Payment status:</strong> <StatusBadge value={detail.paymentStatus} /></p>
            <p><strong>Requested:</strong> {formatDateTime(detail.createdAt)}</p>
            <div className="modal-actions">
              <button className="btn btn-outline btn-small" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
