"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUpload from "./ImageUpload";
import { useToast } from "./ToastProvider";
import { apiRequest } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";

export default function ServiceForm({ service }) {
  const router = useRouter();
  const toast = useToast();
  const editing = Boolean(service);

  const [form, setForm] = useState({
    serviceName: service?.serviceName || "",
    category: service?.category || CATEGORIES[0],
    description: service?.description || "",
    price: service?.price ?? "",
    duration: service?.duration ?? "",
    image: service?.image || "",
    status: service?.status || "active",
  });
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    if (!form.serviceName.trim() || !form.description.trim() || !form.image) {
      return "Service name, description and image are required.";
    }
    const price = Number(form.price);
    const duration = Number(form.duration);

    if (!Number.isFinite(price) || price <= 0) return "Price must be a positive number.";
    if (!Number.isFinite(duration) || duration <= 0) return "Duration must be a positive number.";
    return "";
  }

  async function submit(event) {
    event.preventDefault();
    const error = validate();

    if (error) {
      toast(error, "error");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        serviceName: form.serviceName.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        duration: Number(form.duration),
      };

      if (editing) {
        await apiRequest(`/api/admin/services/${service._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast("Service updated.");
      } else {
        await apiRequest("/api/admin/services", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast("Service added.");
      }

      router.push("/dashboard/admin/services");
      router.refresh();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form-card" style={{ maxWidth: 760 }} onSubmit={submit}>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="serviceName">Service name</label>
          <input
            id="serviceName"
            value={form.serviceName}
            onChange={(event) => update("serviceName", event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="price">Price ($)</label>
          <input
            id="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={(event) => update("price", event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="duration">Duration (minutes)</label>
          <input
            id="duration"
            type="number"
            min="1"
            value={form.duration}
            onChange={(event) => update("duration", event.target.value)}
            required
          />
        </div>
        <div className="form-group full">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="form-group full">
          <ImageUpload value={form.image} onChange={(url) => update("image", url)} />
        </div>
      </div>
      <button className="btn btn-primary" disabled={saving}>
        {saving ? "Saving..." : editing ? "Update Service" : "Add Service"}
      </button>
    </form>
  );
}
