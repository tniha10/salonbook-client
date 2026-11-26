"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ServiceForm from "@/components/ServiceForm";
import { apiRequest } from "@/lib/api";

export default function EditServicePage() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");

    apiRequest(`/api/admin/services/${id}`)
      .then((data) => setService(data.service))
      .catch((loadError) => setError(loadError.message || "Could not load this service."))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <DashboardLayout role="admin" title="Edit Service" subtitle="Update the service details below.">
      {loading && <Loading text="Loading service..." />}
      {error && (
        <div className="error-state" role="alert">
          <p>{error}</p>
          <Link href="/dashboard/admin/services" className="btn btn-outline btn-small">
            Back to services
          </Link>
        </div>
      )}
      {!loading && !error && service && <ServiceForm service={service} />}
    </DashboardLayout>
  );
}
