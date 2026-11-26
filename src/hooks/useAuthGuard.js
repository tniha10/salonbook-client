"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

// One small hook shared by all protected pages.
export default function useAuthGuard(requiredRole) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      setReady(false);
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (session.user.isBlocked) {
      setReady(false);
      router.replace("/blocked");
      return;
    }

    if (requiredRole && session.user.role !== requiredRole) {
      setReady(false);
      router.replace("/dashboard");
      return;
    }

    setReady(true);
  }, [isPending, session, requiredRole, pathname, router]);

  return { ready, user: session?.user };
}
