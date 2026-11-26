"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import useAuthGuard from "@/hooks/useAuthGuard";

export default function DashboardIndex() {
  const router = useRouter();
  const { ready, user } = useAuthGuard();

  useEffect(() => {
    if (ready) {
      router.replace(user?.role === "admin" ? "/dashboard/admin" : "/dashboard/customer");
    }
  }, [ready, user, router]);

  return (
    <div className="container section">
      <Loading text="Opening your dashboard..." />
    </div>
  );
}
