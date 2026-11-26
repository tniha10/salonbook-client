"use client";

import { useId, useState } from "react";
import { apiRequest } from "@/lib/api";
import Loading from "./Loading";
import { useToast } from "./ToastProvider";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

export default function ImageUpload({ value, onChange, label = "Service image" }) {
  const toast = useToast();
  const inputId = useId();
  const [uploading, setUploading] = useState(false);

  async function handleFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];

    if (!allowedTypes.includes(file.type)) {
      toast("Please choose a PNG, JPEG, WebP or GIF image.", "error");
      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast("Image must be smaller than 4 MB.", "error");
      input.value = "";
      return;
    }

    try {
      setUploading(true);
      const dataUrl = await readAsDataUrl(file);
      const result = await apiRequest("/api/uploads/image", {
        method: "POST",
        body: JSON.stringify({ image: dataUrl }),
      });
      onChange(result.url);
      toast("Image uploaded.");
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="form-group">
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFile}
        disabled={uploading}
      />
      <span className="hint">Images are hosted with ImgBB. Maximum size is 4 MB.</span>
      {uploading && <Loading text="Uploading image..." />}
      {value && <img src={value} alt="Preview" className="table-thumb" style={{ width: 90, height: 90 }} />}
    </div>
  );
}
