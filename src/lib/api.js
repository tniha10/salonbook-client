import { authClient } from "./auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path, options = {}, withToken = true) {
  // Check when a request is made so `next build` can run before host env vars exist.
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL must be set in production.");
  }

  const headers = { ...(options.headers || {}) };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (withToken) {
    const { data } = await authClient.token();

    if (!data?.token) {
      throw new Error("Please sign in again.");
    }

    headers.Authorization = `Bearer ${data.token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }

  return result;
}

// Public endpoints (browsing services) do not need a token.
export function publicRequest(path, options = {}) {
  return request(path, options, false);
}

// Protected endpoints always send a fresh Better Auth JWT.
export function apiRequest(path, options = {}) {
  return request(path, options, true);
}
