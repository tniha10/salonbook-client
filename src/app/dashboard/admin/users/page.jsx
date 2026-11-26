"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";

export default function ManageUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [blockTarget, setBlockTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    apiRequest("/api/users/admin")
      .then((data) => setUsers(data.users))
      .catch((loadError) => setError(loadError.message || "Could not load users."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleBlock() {
    if (!blockTarget) return;

    try {
      setBusy(true);
      await apiRequest(`/api/users/admin/${blockTarget.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !blockTarget.isBlocked }),
      });
      toast(blockTarget.isBlocked ? "User unblocked." : "User blocked.");
      setBlockTarget(null);
      load();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardLayout role="admin" title="Manage Users" subtitle="View customers and control account access.">
      {loading && <Loading text="Loading users..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}
      {!loading && !error && users.length === 0 && (
        <div className="empty-state">No registered customers yet.</div>
      )}
      {!loading && !error && users.length > 0 && (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Access</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {user.image ? (
                          <img src={user.image} alt="" className="table-thumb" />
                        ) : (
                          <span className="avatar">{user.name?.charAt(0).toUpperCase()}</span>
                        )}
                        <strong>{user.name}</strong>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.phone || "-"}</td>
                    <td>
                      <span className={`badge ${user.isBlocked ? "badge-cancelled" : "badge-confirmed"}`}>
                        {user.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="btn btn-outline btn-small" onClick={() => setDetail(user)}>
                          Details
                        </button>
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() => setBlockTarget(user)}
                          disabled={busy}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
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
        open={Boolean(blockTarget)}
        title={blockTarget?.isBlocked ? "Unblock this user?" : "Block this user?"}
        message={
          blockTarget?.isBlocked
            ? "They will be able to access protected features again."
            : "They will immediately lose access to protected platform features."
        }
        confirmText={blockTarget?.isBlocked ? "Unblock user" : "Block user"}
        onConfirm={toggleBlock}
        onCancel={() => setBlockTarget(null)}
      />

      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h3>Customer details</h3>
            <p><strong>Name:</strong> {detail.name}</p>
            <p><strong>Email:</strong> {detail.email}</p>
            <p><strong>Phone:</strong> {detail.phone || "-"}</p>
            <p><strong>Role:</strong> <StatusBadge value={detail.role} /></p>
            <p><strong>Access:</strong> {detail.isBlocked ? "Blocked" : "Active"}</p>
            <div className="modal-actions">
              <button className="btn btn-outline btn-small" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
