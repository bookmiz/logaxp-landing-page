"use client";

import React, { useEffect, useMemo, useState } from "react";
import Access from "../Access";
import s from "../access.module.css";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/logaxp/hooks/useAuth";
import { toast } from "@/logaxp/components/ui/toast";

function slugify(v: string) {
  return v
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getPasswordScore(password: string) {
  return [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const steps = ["Workspace", "Owner", "Review"];
export default function SignupTenantPage() {
  const router = useRouter();
  const { signupTenant, loading, error } = useAuth();

  const [step, setStep] = useState(0);
  const [tenantName, setTenantName] = useState("");
  const [tenantSlug, setTenantSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [success, setSuccess] = useState<null | { organizationSlug?: string }>(null);

  useEffect(() => {
    if (!slugTouched) setTenantSlug(slugify(tenantName));
  }, [tenantName, slugTouched]);

  const normalizedSlug = useMemo(() => slugify(tenantSlug), [tenantSlug]);
  const passwordScore = useMemo(() => getPasswordScore(ownerPassword), [ownerPassword]);

  const slugError = useMemo(() => {
    if (!tenantSlug) return "";
    if (tenantSlug !== normalizedSlug) return "Use lowercase letters, numbers, and hyphens.";
    if (!slugRegex.test(tenantSlug)) return "Use lowercase letters, numbers, and hyphens.";
    if (tenantSlug.length < 2) return "Use at least two characters.";
    return "";
  }, [tenantSlug, normalizedSlug]);

  const workspaceReady = Boolean(tenantName.trim() && tenantSlug.trim() && !slugError);
  const ownerReady = Boolean(
    ownerEmail.trim() &&
      isValidEmail(ownerEmail) &&
      ownerPassword.length >= 8 &&
      ownerPassword === confirm
  );
  const canSubmit = workspaceReady && ownerReady;

  const goNext = () => {
    if (step === 0 && !workspaceReady) return;
    if (step === 1 && !ownerReady) return;
    setStep((value) => Math.min(value + 1, steps.length - 1));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (step < 2) return goNext();
    if (!canSubmit) return;

    try {
      const res = await signupTenant({
        tenantName: tenantName.trim(),
        tenantSlug: tenantSlug.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPassword,
      });

      setSuccess({
        organizationSlug: res.tenant?.slug ?? tenantSlug.trim(),
      });

      toast.success("Workspace created. Check your email to verify your account.");
    } catch {
      // useAuth handles the error state and toast.
    }
  };

  return (
    <Access signup>
      {!success && <>
        <div className={s.progress} aria-hidden="true">
          {steps.map((label, i) => <span key={label} data-active={i <= step} />)}
        </div>
        <p className={s.step} aria-live="polite">Step {step + 1} of {steps.length} · {steps[step]}</p>
      </>}
      <div key={success ? "created" : step} className={s.stage}>
          {success ? (
            <SuccessState
              slug={success.organizationSlug || tenantSlug}
              onLogin={() => router.replace("/admin/login")}
              onCreateAnother={() => {
                setSuccess(null);
                setStep(0);
                setTenantName("");
                setTenantSlug("");
                setSlugTouched(false);
                setOwnerEmail("");
                setOwnerPassword("");
                setConfirm("");
              }}
            />
          ) : (
            <form onSubmit={onSubmit}>
              {step === 0 ? (
                <WorkspaceStep
                  tenantName={tenantName}
                  tenantSlug={tenantSlug}
                  slugError={slugError}
                  onTenantNameChange={setTenantName}
                  onTenantSlugChange={(value) => {
                    setSlugTouched(true);
                    setTenantSlug(value.toLowerCase().trim());
                  }}
                />
              ) : null}

              {step === 1 ? (
                <OwnerStep
                  ownerEmail={ownerEmail}
                  ownerPassword={ownerPassword}
                  confirm={confirm}
                  passwordScore={passwordScore}
                  onOwnerEmailChange={setOwnerEmail}
                  onOwnerPasswordChange={setOwnerPassword}
                  onConfirmChange={setConfirm}
                />
              ) : null}

              {step === 2 ? (
                <ReviewStep
                  tenantName={tenantName}
                  tenantSlug={tenantSlug}
                  ownerEmail={ownerEmail}
                  error={error}
                />
              ) : null}

              <div className={s.actions}>
                {step > 0 && <button type="button" className={s.back} disabled={loading} onClick={() => setStep(step - 1)}>
                  <ArrowLeft size={16}/> Back
                </button>}
                <button type="submit" className={s.primary} disabled={loading || !(step === 0 ? workspaceReady : step === 1 ? ownerReady : canSubmit)}>
                  {loading && <Loader2 size={16} className="animate-spin"/>}
                  {step === 2 ? "Create workspace" : "Continue"}
                </button>
              </div>
            </form>
          )}
      </div>
    </Access>
  );
}

function WorkspaceStep({
  tenantName,
  tenantSlug,
  slugError,
  onTenantNameChange,
  onTenantSlugChange,
}: {
  tenantName: string;
  tenantSlug: string;
  slugError: string;
  onTenantNameChange: (value: string) => void;
  onTenantSlugChange: (value: string) => void;
}) {
  return (
    <div>
      <StepHeading
        title="Create your HR workspace"
        text="Choose a name and ID for your organization in LogaXP HR Suite."
      />

      <div className="space-y-5">
        <Field label="Organization name">
          <input
            autoComplete="organization"
            value={tenantName}
            onChange={(event) => onTenantNameChange(event.target.value)}
            placeholder="Acme Corporation"
          />
        </Field>

        <Field label="Workspace ID" error={slugError}>
          <input
            value={tenantSlug}
            onChange={(event) => onTenantSlugChange(event.target.value)}
            placeholder="acme"
          />
        </Field>
      </div>


    </div>
  );
}

function OwnerStep({
  ownerEmail,
  ownerPassword,
  confirm,
  passwordScore,
  onOwnerEmailChange,
  onOwnerPasswordChange,
  onConfirmChange,
}: {
  ownerEmail: string;
  ownerPassword: string;
  confirm: string;
  passwordScore: number;
  onOwnerEmailChange: (value: string) => void;
  onOwnerPasswordChange: (value: string) => void;
  onConfirmChange: (value: string) => void;
}) {
  const emailError = ownerEmail && !isValidEmail(ownerEmail) ? "Enter a valid email address." : "";
  const confirmError = confirm && confirm !== ownerPassword ? "Passwords do not match." : "";

  return (
    <div>
      <StepHeading
        title="Set up your account"
        text="You’ll be the first administrator of this workspace."
      />

      <div className="mt-6 space-y-5">
        <Field label="Owner email" error={emailError}>
          <input
            type="email" autoComplete="email"
            value={ownerEmail}
            onChange={(event) => onOwnerEmailChange(event.target.value)}
            placeholder="admin@company.com"
          />
        </Field>

        <div className="space-y-5">
          <Field label="Password">
            <input
              type="password" autoComplete="new-password"
              value={ownerPassword}
              onChange={(event) => onOwnerPasswordChange(event.target.value)}
              placeholder="Minimum 8 characters"
            />
          </Field>

          <Field label="Confirm password" error={confirmError}>
            <input
              type="password" autoComplete="new-password"
              value={confirm}
              onChange={(event) => onConfirmChange(event.target.value)}
              placeholder="Re-enter password"
            />
          </Field>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>Password strength</span>
          <span>{passwordScore >= 5 ? "Strong" : passwordScore >= 3 ? "Good" : ownerPassword ? "Weak" : "Not set"}</span>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {[0, 1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className={index < passwordScore ? "h-1.5 rounded-full bg-[#a3d900]" : "h-1.5 rounded-full bg-slate-200"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ReviewStep({
  tenantName,
  tenantSlug,
  ownerEmail,
  error,
}: {
  tenantName: string;
  tenantSlug: string;
  ownerEmail: string;
  error: string | null;
}) {
  return (
    <div>
      <StepHeading
        title="Review and create"
        text="Check your details before creating the workspace."
      />

      <div className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-200">
        <ReviewRow label="Organization" value={tenantName} />
        <ReviewRow label="Workspace ID" value={tenantSlug} />
        <ReviewRow label="Owner email" value={ownerEmail} />
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}
    </div>
  );
}

function SuccessState({
  slug,
  onLogin,
  onCreateAnother,
}: {
  slug: string;
  onLogin: () => void;
  onCreateAnother: () => void;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#a3d900]/20 text-[#5f8700]">
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em]">Workspace created</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        Check your email to verify the owner account, then sign in to continue.
      </p>

      <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-slate-50 px-4 py-3 text-sm">
        <span className="text-slate-500">Workspace:</span>{" "}
        <span className="font-mono font-semibold text-slate-950">{slug}</span>
      </div>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onLogin}
          className="rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
        >
          Continue to sign in
        </button>
        <button
          type="button"
          onClick={onCreateAnother}
          className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Create another
        </button>
      </div>
    </div>
  );
}

function StepHeading({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <span className="mt-2 block">{children}</span>
      {error ? <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-950">{value}</span>
    </div>
  );
}
