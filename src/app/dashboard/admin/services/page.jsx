"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ManageServices() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    apiRequest("/api/admin/services")
      .then((data) => setServices(data.services))
      .catch((loadError) => setError(loadError.message || "Could not load services."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleStatus(service) {
    try {
      await apiRequest(`/api/admin/services/${service._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: service.status === "active" ? "inactive" : "active" }),
      });
      toast("Service status updated.");
      load();
    } catch (error) {
      toast(error.message, "error");
    }
  }

  async function deleteService() {
    if (!deleteTarget) return;
    setBusy(true);

    try {
      await apiRequest(`/api/admin/services/${deleteTarget._id}`, { method: "DELETE" });
      toast("Service deleted.");
      setDeleteTarget(null);
      load();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardLayout
      role="admin"
      title="Manage Services"
      subtitle="Add, edit, activate or remove salon services."
    >
      <div className="dashboard-topbar">
        <p className="muted">{services.length} total services</p>
        <Link href="/dashboard/admin/services/new" className="btn btn-primary btn-small">
          Add New Service
        </Link>
      </div>

      {loading && <Loading text="Loading services..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}
      {!loading && !error && services.length === 0 && (
        <div className="empty-state">No services yet. Add your first service above.</div>
      )}
      {!loading && !error && services.length > 0 && (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id}>
                    <td><img src={service.image} alt="" className="table-thumb" /></td>
                    <td><strong>{service.serviceName}</strong></td>
                    <td>{service.category}</td>
                    <td>{formatPrice(service.price)}</td>
                    <td>{service.duration} min</td>
                    <td><StatusBadge value={service.status} /></td>
                    <td>
                      <div className="action-row">
                        <Link
                          href={`/dashboard/admin/services/${service._id}/edit`}
                          className="btn btn-outline btn-small"
                        >
                          Edit
                        </Link>
                        <button className="btn btn-outline btn-small" onClick={() => toggleStatus(service)}>
                          {service.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() => setDeleteTarget(service)}
                        >
                          Delete
                        </button>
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
        open={Boolean(deleteTarget)}
        title="Delete this service?"
        message={`"${deleteTarget?.serviceName || ""}" will be removed permanently.`}
        confirmText="Delete service"
        onConfirm={deleteService}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
