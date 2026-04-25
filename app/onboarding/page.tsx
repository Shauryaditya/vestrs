"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { COUNTRY_OPTIONS } from "@/lib/constants";
import type { FlowSummary, ServiceResponse, User } from "@/lib/types";

type BannerState = {
  tone: "success" | "failure" | "loading" | "idle";
  message: string;
};

const initialBanner: BannerState = { tone: "idle", message: "" };

export default function OnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    nationality: COUNTRY_OPTIONS[0],
    domicile: COUNTRY_OPTIONS[0],
    phoneNumber: "",
  });
  const [banner, setBanner] = useState<BannerState>(initialBanner);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadFlow() {
      const response = await fetch("/api/flow", { cache: "no-store" });
      const summary = (await response.json()) as FlowSummary;

      if (!isMounted) {
        return;
      }

      if (summary.currentUser) {
        router.replace("/dashboard");
        return;
      }

      setIsLoading(false);
    }

    void loadFlow();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setBanner({ tone: "loading", message: "Creating investor profile..." });

    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const raw = await response.text();
    const result = raw
      ? (JSON.parse(raw) as ServiceResponse<User>)
      : ({
          ok: false,
          message: "The server returned an empty response.",
        } as ServiceResponse<User>);

    setIsSubmitting(false);
    setBanner({
      tone: result.ok ? "success" : "failure",
      message: result.message,
    });

    if (result.ok) {
      router.push("/dashboard");
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] px-6 py-5 text-sm text-[color:var(--muted)] shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          Preparing onboarding...
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid w-full gap-6 overflow-hidden rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface-strong)] shadow-[0_30px_80px_rgba(15,23,42,0.08)] lg:grid-cols-[0.95fr_1.05fr]">
        <div className="bg-slate-900 px-6 py-8 text-slate-50 sm:px-8 sm:py-10">
          <div className="inline-flex rounded-full bg-[rgba(255,255,255,0.08)] px-4 py-1 text-sm font-medium text-teal-200">
            Step 1 of 5
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            Start with investor onboarding.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-slate-300">
            Capture the investor&apos;s identity first, then move them into the
            compliance, bank linking, and investment workflow on the dashboard.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <p>Name, email, nationality, domicile, and phone number are persisted in PostgreSQL.</p>
            <p>KYC, accreditation, bank linking, and transactions are completed after onboarding.</p>
            <p>Every important action is added to the audit log for traceability.</p>
          </div>
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            Already onboarded in this environment?{" "}
            <Link className="font-semibold text-white underline-offset-4 hover:underline" href="/dashboard">
              Open dashboard
            </Link>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-8 sm:py-10">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.24em] text-[color:var(--brand-strong)]">
              Investor profile
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              Create a new investor
            </h2>
            <p className="mt-3 text-base leading-7 text-[color:var(--muted)]">
              This page is intentionally focused on onboarding so the flow is
              cleaner and the backend starts from a clear persisted user record.
            </p>
          </div>

          <div
            className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
              banner.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : banner.tone === "failure"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : banner.tone === "loading"
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--muted)]"
            }`}
          >
            {banner.message || "Enter investor details to begin the flow."}
          </div>

          <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <Field
              label="Full name"
              value={form.name}
              onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
              placeholder="Aarav Mehta"
            />
            <Field
              label="Email"
              value={form.email}
              onChange={(value) => setForm((prev) => ({ ...prev, email: value }))}
              placeholder="aarav@example.com"
              type="email"
            />
            <SelectField
              label="Nationality"
              value={form.nationality}
              onChange={(value) => setForm((prev) => ({ ...prev, nationality: value }))}
              options={COUNTRY_OPTIONS}
            />
            <SelectField
              label="Domicile"
              value={form.domicile}
              onChange={(value) => setForm((prev) => ({ ...prev, domicile: value }))}
              options={COUNTRY_OPTIONS}
            />
            <div className="md:col-span-2">
              <Field
                label="Phone number"
                value={form.phoneNumber}
                onChange={(value) => setForm((prev) => ({ ...prev, phoneNumber: value }))}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between gap-3">
              <p className="text-sm text-[color:var(--muted)]">
                After creation, the investor is redirected to the dashboard.
              </p>
              <ActionButton
                type="submit"
                label={isSubmitting ? "Creating..." : "Create investor"}
                disabled={isSubmitting}
              />
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-slate-800">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-2xl border border-[color:var(--border)] bg-white px-4 text-slate-900 outline-none transition focus:border-[color:var(--brand)] focus:ring-4 focus:ring-teal-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-slate-800">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-2xl border border-[color:var(--border)] bg-white px-4 text-slate-900 outline-none transition focus:border-[color:var(--brand)] focus:ring-4 focus:ring-teal-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ActionButton({
  label,
  type,
  disabled,
}: {
  label: string;
  type: "button" | "submit";
  disabled: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className="inline-flex h-11 items-center justify-center rounded-full bg-[color:var(--brand)] px-5 text-sm font-semibold text-white transition hover:bg-[color:var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {label}
    </button>
  );
}
