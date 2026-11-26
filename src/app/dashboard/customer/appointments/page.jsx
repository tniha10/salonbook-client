"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export default function MyAppointments() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [detail, setDetail] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    apiRequest("/api/appointments/me")
      .then((data) => setAppointments(data.appointments))
      .catch((loadError) => setError(loadError.message || "Could not load your appointments."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancelAppointment() {
    if (!cancelTarget) return;

    try {
      setBusyId(cancelTarget.id);
      await apiRequest(`/api/appointments/me/${cancelTarget.id}/cancel`, { method: "PATCH" });
      toast("Appointment cancelled.");
      setCancelTarget(null);
      load();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusyId("");
    }
  }

  async function payNow(appointment) {
    try {
      setBusyId(appointment.id);
      const result = await apiRequest("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ appointmentId: appointment.id }),
      });
      window.location.href = result.url;
    } catch (error) {
      toast(error.message, "error");
      setBusyId("");
    }
  }

  return (
    <DashboardLayout
      role="customer"
      title="My Appointments"
      subtitle="Track every request, payment and status in one place."
    >
      {loading && <Loading text="Loading appointments..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}

      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">No appointment requests yet.</div>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="appointment-list">
          {appointments.map((item) => (
            <article className="appointment-card" key={item.id}>
              <img src={item.service?.image} alt={item.service?.serviceName || "Service"} />
              <div>
                <h3>{item.service?.serviceName || "Service"}</h3>
                <p className="muted" style={{ marginBottom: 6 }}>
                  {item.service?.category || "Salon service"}
                </p>
                <div className="appointment-details">
                  <span>Date: <strong>{formatDate(item.appointmentDate)}</strong></span>
                  <span>Time: <strong>{item.timeSlot}</strong></span>
                  <span>Price: <strong>{formatPrice(item.servicePrice)}</strong></span>
                  <span>Requested: <strong>{formatDateTime(item.createdAt)}</strong></span>
                  <span>Status: <StatusBadge value={item.status} /></span>
                  <span>Payment: <StatusBadge value={item.paymentStatus} /></span>
                </div>
              </div>
              <div className="appointment-actions">
                <button className="btn btn-outline btn-small" onClick={() => setDetail(item)}>
                  View Details
                </button>
                {item.status === "pending" && (
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => setCancelTarget(item)}
                    disabled={busyId === item.id}
                  >
                    Cancel Request
                  </button>
                )}
                {item.status === "confirmed" && item.paymentStatus === "unpaid" && (
                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => payNow(item)}
                    disabled={busyId === item.id}
                  >
                    {busyId === item.id ? "Redirecting..." : "Pay Now"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        message="This will release the time slot. This action cannot be undone."
        confirmText="Cancel appointment"
        onConfirm={cancelAppointment}
        onCancel={() => setCancelTarget(null)}
      />

      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>Appointment details</h3>
            <p><strong>Service:</strong> {detail.service?.serviceName}</p>
            <p><strong>Category:</strong> {detail.service?.category}</p>
            <p><strong>Duration:</strong> {detail.service?.duration} minutes</p>
            <p><strong>Date and time:</strong> {formatDate(detail.appointmentDate)} at {detail.timeSlot}</p>
            <p><strong>Price:</strong> {formatPrice(detail.servicePrice)}</p>
            <p><strong>Your message:</strong> {detail.message || "None"}</p>
            <p><strong>Requested:</strong> {formatDateTime(detail.createdAt)}</p>
            <p><strong>Appointment status:</strong> <StatusBadge value={detail.status} /></p>
            <p><strong>Payment status:</strong> <StatusBadge value={detail.paymentStatus} /></p>
            <div className="modal-actions">
              <button className="btn btn-outline btn-small" onClick={() => setDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
