"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest, publicRequest } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import useAuthGuard from "@/hooks/useAuthGuard";

// The salon is in Dhaka, so dates and times are compared in Dhaka time.
function salonNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function today() {
  return salonNow().date;
}

function hasPassed(date, slot) {
  const [time, period] = slot.split(" ");
  const [hour, minute] = time.split(":").map(Number);
  const minutes = ((hour % 12) + (period === "PM" ? 12 : 0)) * 60 + minute;
  const now = salonNow();
  return date === now.date && minutes <= now.minutes;
}

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const { ready, user } = useAuthGuard();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [date, setDate] = useState(today());
  const [timeSlot, setTimeSlot] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    publicRequest(`/api/services/${id}`)
      .then((data) => {
        if (mounted) setService(data.service);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  async function submitBooking(event) {
    event.preventDefault();

    if (!date || !timeSlot) {
      toast("Please choose a date and time slot.", "error");
      return;
    }

    try {
      setSubmitting(true);
      await apiRequest("/api/appointments", {
        method: "POST",
        body: JSON.stringify({ serviceId: id, appointmentDate: date, timeSlot, message }),
      });
      toast("Appointment request sent. You can track it in your dashboard.");
      router.push("/dashboard/customer/appointments");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  const canBook = ready && user?.role === "customer" && service?.status === "active";
  if (!ready) {
  return <Loading text="Checking your account..." />;
}

  return (
    <section className="section">
      <div className="container">
        {loading && <Loading text="Loading service details..." />}
        {error && (
          <div className="error-state">
            <h2>Service unavailable</h2>
            <p>{error}</p>
            <Link href="/services" className="btn btn-outline btn-small">
              Back to services
            </Link>
          </div>
        )}

        {!loading && !error && service && (
          <>
            <div className="detail-grid">
              <img src={service.image} alt={service.serviceName} className="detail-image" />

              <div className="detail-panel">
                <span className="tag">{service.category}</span>
                <h1 style={{ fontSize: "2.3rem", marginTop: 12 }}>{service.serviceName}</h1>
                <p className="muted">{service.description}</p>
                <div className="meta-row">
                  <strong style={{ fontSize: "1.3rem" }}>{formatPrice(service.price)}</strong>
                  <span className="muted">{service.duration} minutes</span>
                  <StatusBadge value={service.status} />
                </div>

                {service.status !== "active" && (
                  <div className="form-error">This service is inactive and cannot be booked.</div>
                )}

                {ready && user?.role === "admin" && (
                  <div className="form-error">Admin accounts cannot submit customer appointments.</div>
                )}

                {canBook && (
                  <form onSubmit={submitBooking} style={{ marginTop: 22 }}>
                    <h3>Request an appointment</h3>
                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="date">Appointment date</label>
                        <input
                          id="date"
                          type="date"
                          min={today()}
                          value={date}
                          onChange={(event) => setDate(event.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="slot">Time slot</label>
                        <select
                          id="slot"
                          value={timeSlot}
                          onChange={(event) => setTimeSlot(event.target.value)}
                          required
                        >
                          <option value="">Choose a time</option>
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot} disabled={hasPassed(date, slot)}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group full">
                        <label htmlFor="message">Additional message (optional)</label>
                        <textarea
                          id="message"
                          value={message}
                          onChange={(event) => setMessage(event.target.value)}
                          placeholder="Tell us anything we should know..."
                        />
                      </div>
                    </div>
                    <button className="btn btn-primary" disabled={submitting}>
                      {submitting ? "Sending request..." : "Request Appointment"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
