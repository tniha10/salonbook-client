"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ImageUpload from "@/components/ImageUpload";
import Loading from "@/components/Loading";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function AdminProfilePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", image: "", email: "", role: "" });

  useEffect(() => {
    setError("");

    apiRequest("/api/users/me")
      .then((data) => setForm(data.user))
      .catch((loadError) => setError(loadError.message || "Could not load your profile."))
      .finally(() => setLoading(false));
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);

    try {
      await apiRequest("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name: form.name, phone: form.phone, image: form.image }),
      });

      // Keep the Better Auth session in sync with the fields a user may edit.
      await authClient.updateUser({
        name: form.name,
        ...(form.image ? { image: form.image } : {}),
      });

      toast("Profile updated.");
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      role="admin"
      title="My Profile"
      subtitle="Update your personal details and profile photo."
    >
      {loading && <Loading text="Loading profile..." />}
      {!loading && error && <div className="form-error" role="alert">{error}</div>}
      {!loading && !error && (
        <div className="profile-layout">
          <form className="form-card" onSubmit={save}>
            <div className="form-group">
              <label>Email</label>
              <input value={form.email || ""} disabled />
              <span className="hint">Email and role cannot be changed here.</span>
            </div>
            <div className="form-group">
              <label htmlFor="admin-name">Full name</label>
              <input
                id="admin-name"
                value={form.name || ""}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-phone">Phone number</label>
              <input
                id="admin-phone"
                value={form.phone || ""}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <ImageUpload
              label="Profile image"
              value={form.image}
              onChange={(url) => setForm((current) => ({ ...current, image: url }))}
            />
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
