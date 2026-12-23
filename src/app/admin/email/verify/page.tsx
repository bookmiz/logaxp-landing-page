"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/logaxp/hooks/useAuth";
import AuthChrome, { AuthResult } from "../../_components/AuthChrome";

export default function VerifyEmailPage() {
  const token = useSearchParams().get("token");
  if (!token) return <AuthChrome title="Verification link missing"
    subtitle="Open the verification link in your email to activate your account." />;
  return <VerifyToken key={token} token={token} />;
}

function VerifyToken({ token }: { token: string }) {
  const { verifyEmail, error } = useAuth();
  const started = useRef(false);
  const [status, setStatus] = useState<"checking" | "success" | "failed">("checking");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void verifyEmail({ token }).then(() => setStatus("success"), () => setStatus("failed"));
  }, [token, verifyEmail]);

  if (status === "success") return <AuthResult title="Email verified"
    subtitle="Your account is ready. Sign in to open your workspace." />;
  if (status === "failed") return <AuthChrome title="Verification failed"
    subtitle={<span role="alert">{error || "Open the latest verification link in your email."}</span>} />;
  return <AuthChrome title="Verifying your email" subtitle="Keep this page open while we check your link.">
    <Loader2 className="motion-safe:animate-spin" aria-label="Verifying email" />
  </AuthChrome>;
}
