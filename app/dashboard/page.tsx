"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ACCREDITATION_PROVIDER,
  BANK_PROVIDER,
  ESCROW_ACCOUNT_NAME,
  KYC_PROVIDER,
} from "@/lib/constants";
import type { FlowSummary, ServiceResponse } from "@/lib/types";

type BannerState = {
  tone: "success" | "failure" | "loading" | "idle";
  message: string;
};

const emptySummary: FlowSummary = {
  currentUser: null,
  kycCheck: null,
  accreditationCheck: null,
  bankAccounts: [],
  transactions: [],
  auditLogs: [],
};

const initialBanner: BannerState = { tone: "idle", message: "" };

export default function DashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<FlowSummary>(emptySummary);
  const [bankForm, setBankForm] = useState({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    routingNumber: "",
    availableBalance: "10000",
    currency: "USD",
  });
  const [investmentAmount, setInvestmentAmount] = useState("2500");
  const [banner, setBanner] = useState<BannerState>(initialBanner);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function loadFlow() {
    const response = await fetch("/api/flow", { cache: "no-store" });
    const nextSummary = (await response.json()) as FlowSummary;
    setSummary(nextSummary);
    setIsLoading(false);
    return nextSummary;
  }

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      const nextSummary = await loadFlow();

      if (!isMounted) {
        return;
      }

      if (!nextSummary.currentUser) {
        router.replace("/onboarding");
      }
    }

    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, [router]);

  function statusTone(status?: string) {
    if (status === "success" || status === "created") {
      return "text-[color:var(--success)]";
    }

    if (status === "pending") {
      return "text-[color:var(--warning)]";
    }

    if (status === "failure") {
      return "text-[color:var(--danger)]";
    }

    return "text-[color:var(--muted)]";
  }

  function cardStatus(status?: string) {
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : "Not started";
  }

  async function postAction<T>(
    url: string,
    body: Record<string, unknown>,
    loadingKey: string,
    loadingMessage: string,
  ) {
    setLoadingAction(loadingKey);
    setBanner({ tone: "loading", message: loadingMessage });

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const raw = await response.text();
    const result = raw
      ? (JSON.parse(raw) as ServiceResponse<T>)
      : ({
          ok: false,
          message: "The server returned an empty response.",
        } as ServiceResponse<T>);

    setLoadingAction(null);
    setBanner({
      tone: result.ok ? "success" : "failure",
      message: result.message,
    });
    await loadFlow();
  }

  async function handleKycSubmit() {
    if (!summary.currentUser) {
      return;
    }

    await postAction(
      "/api/kyc",
      { userId: summary.currentUser.id },
      "kyc",
      "Submitting KYC / AML / liveliness...",
    );
  }

  async function handleAccreditationSubmit() {
    if (!summary.currentUser) {
      return;
    }

    await postAction(
      "/api/accreditation",
      { userId: summary.currentUser.id },
      "accreditation",
      "Submitting investor accreditation review...",
    );
  }

  async function handleLinkBank(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!summary.currentUser) {
      return;
    }

    await postAction(
      "/api/bank/link",
      {
        userId: summary.currentUser.id,
        ...bankForm,
        accountHolderName:
          bankForm.accountHolderName || summary.currentUser.name,
        availableBalance: Number(bankForm.availableBalance),
      },
      "bank",
      "Linking bank account...",
    );
  }

  async function handleInvest() {
    if (!summary.currentUser) {
      return;
    }

    const primaryBank = summary.bankAccounts.find(
      (account) => account.status === "success",
    );
    if (!primaryBank) {
      setBanner({
        tone: "failure",
        message: "Link a successful bank account before investing.",
      });
      return;
    }

    await postAction(
      "/api/investments",
      {
        userId: summary.currentUser.id,
        bankAccountId: primaryBank.id,
        amount: Number(investmentAmount),
      },
      "investment",
      "Moving funds to escrow...",
    );
  }

  async function handleLogout() {
    setLoadingAction("logout");
    setBanner({ tone: "loading", message: "Ending your session..." });

    await fetch("/api/logout", {
      method: "POST",
    });

    setLoadingAction(null);
    router.push("/onboarding");
    router.refresh();
  }

  const primaryBank = summary.bankAccounts.find(
    (account) => account.status === "success",
  );

  if (isLoading || !summary.currentUser) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] px-6 py-5 text-sm text-[color:var(--muted)] shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          Preparing your dashboard...
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface-strong)] shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
        <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
          <div className="space-y-5">
            <div className="inline-flex rounded-full bg-[rgba(15,118,110,0.1)] px-4 py-1 text-sm font-medium text-[color:var(--brand-strong)]">
              Dashboard
            </div>
            <div className="space-y-3">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                Compliance, bank linking, and funding after onboarding.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-[color:var(--muted)] sm:text-lg">
                The investor profile is already created. This dashboard handles the
                remaining screening-round flow from KYC to escrow funding.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard
                label="KYC"
                value={cardStatus(summary.kycCheck?.status)}
                tone={statusTone(summary.kycCheck?.status)}
              />
              <MetricCard
                label="Accreditation"
                value={cardStatus(summary.accreditationCheck?.status)}
                tone={statusTone(summary.accreditationCheck?.status)}
              />
              <MetricCard
                label="Invested"
                value={`$${summary.transactions.reduce((sum, item) => sum + item.amount, 0)}`}
                tone="text-slate-900"
              />
            </div>
          </div>

          <div className="rounded-[28px] bg-slate-900 p-6 text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.24em] text-teal-200">
                Flow summary
              </p>
              <div className="space-y-4 text-sm leading-6 text-slate-300">
                <p>
                  User: <span className="font-medium text-white">{summary.currentUser.name}</span>
                </p>
                <p>
                  Funding destination: <span className="font-medium text-white">{ESCROW_ACCOUNT_NAME}</span>
                </p>
                <p>
                  Bank provider: <span className="font-medium text-white">{BANK_PROVIDER}</span>
                </p>
                <p>
                  Audit events: <span className="font-medium text-white">{summary.auditLogs.length}</span>
                </p>
              </div>
              <div
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  banner.tone === "success"
                    ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-100"
                    : banner.tone === "failure"
                      ? "border-red-300/40 bg-red-400/10 text-red-100"
                      : banner.tone === "loading"
                        ? "border-amber-300/40 bg-amber-400/10 text-amber-100"
                        : "border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                {banner.message || "Ready for the next workflow step."}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loadingAction !== null}
                className="inline-flex text-sm font-semibold text-teal-200 underline-offset-4 hover:underline disabled:opacity-60"
              >
                {loadingAction === "logout" ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <Panel
            title="Investor Record"
            subtitle="The onboarding step is now separated, so this page starts after user creation."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <ReadOnlyField label="Full name" value={summary.currentUser.name} />
              <ReadOnlyField label="Email" value={summary.currentUser.email} />
              <ReadOnlyField label="Nationality" value={summary.currentUser.nationality} />
              <ReadOnlyField label="Domicile" value={summary.currentUser.domicile} />
              <div className="md:col-span-2">
                <ReadOnlyField label="Phone number" value={summary.currentUser.phoneNumber} />
              </div>
            </div>
          </Panel>

          <Panel
            title="2. Compliance Checks"
            subtitle="Mock providers return success, failure, or pending. Retries are tracked."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <StatusCard
                title="KYC / AML / Liveliness"
                provider={KYC_PROVIDER}
                status={summary.kycCheck?.status}
                detail={
                  summary.kycCheck
                    ? `Attempt ${summary.kycCheck.attempts}/${summary.kycCheck.maxAttempts} | Ref ${summary.kycCheck.referenceId}`
                    : "No checks submitted yet."
                }
                buttonLabel={
                  loadingAction === "kyc"
                    ? "Processing..."
                    : summary.kycCheck
                      ? "Retry KYC"
                      : "Run KYC"
                }
                onClick={handleKycSubmit}
                disabled={loadingAction !== null}
              />
              <StatusCard
                title="Investor Accreditation"
                provider={ACCREDITATION_PROVIDER}
                status={summary.accreditationCheck?.status}
                detail={
                  summary.accreditationCheck
                    ? `Attempt ${summary.accreditationCheck.attempts}/${summary.accreditationCheck.maxAttempts} | ETA ${summary.accreditationCheck.eta}`
                    : "No accreditation review submitted yet."
                }
                buttonLabel={
                  loadingAction === "accreditation"
                    ? "Processing..."
                    : summary.accreditationCheck
                      ? "Retry accreditation"
                      : "Run accreditation"
                }
                onClick={handleAccreditationSubmit}
                disabled={loadingAction !== null}
              />
            </div>
          </Panel>

          <Panel
            title="3. Bank Linking"
            subtitle="Simulated Plaid-style linking with masked account storage and balance tracking."
          >
            <form className="grid gap-4 md:grid-cols-2" onSubmit={handleLinkBank}>
              <Field
                label="Bank name"
                value={bankForm.bankName}
                onChange={(value) => setBankForm((prev) => ({ ...prev, bankName: value }))}
                placeholder="HSBC Premier"
              />
              <Field
                label="Account holder"
                value={bankForm.accountHolderName || summary.currentUser.name}
                onChange={(value) =>
                  setBankForm((prev) => ({ ...prev, accountHolderName: value }))
                }
                placeholder="Aarav Mehta"
              />
              <Field
                label="Account number"
                value={bankForm.accountNumber}
                onChange={(value) =>
                  setBankForm((prev) => ({ ...prev, accountNumber: value }))
                }
                placeholder="001234567890"
              />
              <Field
                label="Routing number"
                value={bankForm.routingNumber}
                onChange={(value) =>
                  setBankForm((prev) => ({ ...prev, routingNumber: value }))
                }
                placeholder="1100001"
              />
              <Field
                label="Available balance"
                value={bankForm.availableBalance}
                onChange={(value) =>
                  setBankForm((prev) => ({ ...prev, availableBalance: value }))
                }
                placeholder="10000"
                type="number"
              />
              <SelectField
                label="Currency"
                value={bankForm.currency}
                onChange={(value) => setBankForm((prev) => ({ ...prev, currency: value }))}
                options={["USD", "INR", "GBP", "SGD"]}
              />
              <div className="md:col-span-2 flex items-center justify-end">
                <ActionButton
                  type="submit"
                  label={loadingAction === "bank" ? "Linking..." : "Link bank"}
                  disabled={loadingAction !== null}
                />
              </div>
            </form>

            <div className="mt-5 grid gap-3">
              {summary.bankAccounts.length === 0 ? (
                <EmptyState text="No bank accounts linked yet." />
              ) : (
                summary.bankAccounts.map((account) => (
                  <div
                    key={account.id}
                    className="flex flex-col gap-2 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {account.bankName} | {account.accountNumberMasked}
                      </p>
                      <p className="text-sm text-[color:var(--muted)]">
                        {account.accountHolderName} | Balance {account.availableBalance} {account.currency}
                      </p>
                    </div>
                    <p className={`text-sm font-semibold ${statusTone(account.status)}`}>
                      {cardStatus(account.status)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel
            title="4. Investment"
            subtitle="Invest from a linked bank account into the escrow account after compliance clearance."
          >
            <div className="space-y-4">
              <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
                <p className="text-sm text-[color:var(--muted)]">Primary funding account</p>
                <p className="mt-1 font-medium text-slate-900">
                  {primaryBank
                    ? `${primaryBank.bankName} | ${primaryBank.accountNumberMasked}`
                    : "No successful bank link yet"}
                </p>
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  Destination: {ESCROW_ACCOUNT_NAME}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <Field
                  label="Investment amount"
                  value={investmentAmount}
                  onChange={setInvestmentAmount}
                  placeholder="2500"
                  type="number"
                />
                <div className="flex items-end">
                  <ActionButton
                    type="button"
                    label={
                      loadingAction === "investment" ? "Investing..." : "Make investment"
                    }
                    disabled={loadingAction !== null}
                    onClick={handleInvest}
                  />
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900 px-4 py-3 text-sm text-slate-200">
                Investment unlock requires successful KYC, successful accreditation,
                and a linked bank account with sufficient balance.
              </div>
            </div>
          </Panel>

          <Panel
            title="5. Transaction History"
            subtitle="Recorded transfers from bank to escrow or pooled legal account."
          >
            <div className="space-y-3">
              {summary.transactions.length === 0 ? (
                <EmptyState text="No investments recorded yet." />
              ) : (
                summary.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-slate-900">
                        {transaction.amount} {transaction.currency}
                      </p>
                      <p className={`text-sm font-semibold ${statusTone(transaction.status)}`}>
                        {cardStatus(transaction.status)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[color:var(--muted)]">
                      {transaction.destinationAccount} | Ref {transaction.referenceId}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Panel>

          <Panel
            title="6. Audit Log"
            subtitle="Every KYC attempt, accreditation event, bank link, and investment is captured."
          >
            <div className="space-y-3">
              {summary.auditLogs.length === 0 ? (
                <EmptyState text="Audit events will appear here after the first action." />
              ) : (
                summary.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-slate-900">{log.action}</p>
                      <p className={`text-sm font-semibold ${statusTone(log.status)}`}>
                        {cardStatus(log.status)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[color:var(--muted)]">{log.details}</p>
                    <p className="mt-1 text-xs text-[color:var(--muted)]">
                      {new Date(log.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Panel>
        </div>
      </section>
    </main>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)] sm:p-6">
      <div className="mb-5 space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
        <p className="text-sm leading-6 text-[color:var(--muted)]">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
      <p className="text-sm text-[color:var(--muted)]">{label}</p>
      <p className={`mt-2 text-lg font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

function StatusCard({
  title,
  provider,
  status,
  detail,
  buttonLabel,
  onClick,
  disabled,
}: {
  title: string;
  provider: string;
  status?: string;
  detail: string;
  buttonLabel: string;
  onClick: () => void;
  disabled: boolean;
}) {
  const tone =
    status === "success"
      ? "text-[color:var(--success)]"
      : status === "pending"
        ? "text-[color:var(--warning)]"
        : status === "failure"
          ? "text-[color:var(--danger)]"
          : "text-[color:var(--muted)]";

  return (
    <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
      <p className="text-sm text-[color:var(--muted)]">{provider}</p>
      <h3 className="mt-1 text-lg font-semibold text-slate-900">{title}</h3>
      <p className={`mt-3 text-sm font-semibold ${tone}`}>
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Not started"}
      </p>
      <p className="mt-2 min-h-12 text-sm leading-6 text-[color:var(--muted)]">
        {detail}
      </p>
      <ActionButton
        type="button"
        label={buttonLabel}
        onClick={onClick}
        disabled={disabled}
      />
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 text-sm font-medium text-slate-800">
      <span>{label}</span>
      <div className="flex min-h-12 items-center rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 text-slate-900">
        {value}
      </div>
    </div>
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
  onClick,
  disabled,
}: {
  label: string;
  type: "button" | "submit";
  onClick?: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-11 items-center justify-center rounded-full bg-[color:var(--brand)] px-5 text-sm font-semibold text-white transition hover:bg-[color:var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {label}
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[color:var(--border)] bg-[rgba(255,255,255,0.55)] px-4 py-6 text-center text-sm text-[color:var(--muted)]">
      {text}
    </div>
  );
}
