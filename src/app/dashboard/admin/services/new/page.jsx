"use client";

import DashboardLayout from "@/components/DashboardLayout";
import ServiceForm from "@/components/ServiceForm";

export default function NewServicePage() {
  return (
    <DashboardLayout role="admin" title="Add a Service" subtitle="Fill in the details and upload an image.">
      <ServiceForm />
    </DashboardLayout>
  );
}
