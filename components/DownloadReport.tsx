"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type LeadFormData,
  ROLES,
  leadSchema,
} from "@/lib/leadSchema";
import { track } from "@/lib/format";
import type {
  CalculatorInput,
  ProcurementResult,
  ScenarioResult,
  SkillsDevelopmentResult,
} from "@/lib/types";
import { ReportPDF, buildFileName } from "./ReportPDF";

interface Props {
  input: CalculatorInput;
  sd: SkillsDevelopmentResult;
  procurement: ProcurementResult;
  scenarios: ScenarioResult[];
}

type ModalState = "hidden" | "form" | "submitting" | "sent";

export function DownloadReport(props: Props) {
  const [modal, setModal] = useState<ModalState>("hidden");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: { followUp: false, role: "CHRO" },
  });

  // Auto-close after sent
  useEffect(() => {
    if (modal !== "sent") return;
    const t = setTimeout(() => setModal("hidden"), 3000);
    return () => clearTimeout(t);
  }, [modal]);

  // Lock body scroll when modal open
  useEffect(() => {
    if (modal === "hidden") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modal]);

  const openForm = () => {
    track("lead_modal_shown");
    setModal("form");
  };

  const onSubmit = async (data: LeadFormData) => {
    setServerError(null);
    setModal("submitting");
    try {
      // Generate PDF
      const { pdf } = await import("@react-pdf/renderer");
      const now = new Date();
      const doc = (
        <ReportPDF
          input={props.input}
          sd={props.sd}
          procurement={props.procurement}
          scenarios={props.scenarios}
          generatedAt={now}
        />
      );
      const blob = await pdf(doc).toBlob();
      const fileName = buildFileName(now);
      const base64 = await blobToBase64(blob);

      // Submit lead + email request
      const spendRand =
        (props.input.payroll * props.input.totalSpendPercent) / 100;
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          pdfBase64: base64,
          fileName,
          inputs: {
            payroll: props.input.payroll,
            headcount: props.input.headcount,
            spendPercent: props.input.totalSpendPercent,
            spendRand,
            accreditation: props.input.isAccredited
              ? "QCTO/SETA"
              : "Not accredited",
            supplierLevel: props.input.supplierLevel,
            sdPoints: props.sd.totalPoints,
            procurementRand: props.procurement.recognisedValue,
            absorptionRate: props.input.absorptionRate,
          },
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Couldn't send. Try again in a moment.");
      }

      // Trigger the actual download
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      track("pdf_downloaded");
      track("lead_form_submitted");
      if (data.followUp) track("lead_followup_opted_in");
      setModal("sent");
      reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something broke.");
      setModal("form");
    }
  };

  const dismiss = () => {
    track("lead_modal_dismissed");
    setModal("hidden");
  };

  return (
    <>
      <div className="text-center py-2">
        <button
          type="button"
          onClick={openForm}
          className="inline-flex items-center justify-center px-7 py-3.5 bg-[var(--orange)] text-white font-semibold rounded-md hover:opacity-90 transition shadow-sm"
        >
          Download my report (PDF)
        </button>
        <p className="mt-2 text-xs text-gray-500">
          One-page summary you can share with your team. Free download.
        </p>
      </div>

      {modal !== "hidden" ? (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40"
          onClick={(e) => {
            if (e.target === e.currentTarget && modal !== "submitting") {
              dismiss();
            }
          }}
        >
          <div
            className="w-full md:w-[480px] max-w-full bg-white rounded-t-2xl md:rounded-2xl p-6 md:p-7 shadow-xl"
            role="dialog"
            aria-modal="true"
          >
            {modal === "sent" ? (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">✓</div>
                <h3 className="text-xl font-display text-[var(--navy)]">
                  Sent. Check your downloads and your inbox.
                </h3>
                <p className="text-sm text-gray-600 mt-1">— The Melsoft team</p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-xl font-display text-[var(--navy)]">
                    A few details and your report is yours.
                  </h3>
                  <button
                    type="button"
                    onClick={dismiss}
                    disabled={modal === "submitting"}
                    className="text-gray-400 hover:text-gray-700 text-2xl leading-none disabled:opacity-50"
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mb-5">
                  We&apos;ll email you the PDF and download a copy now. Our
                  team will only follow up if you ask us to.
                </p>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-3"
                  noValidate
                >
                  <Field label="First name" error={errors.firstName?.message}>
                    <input
                      type="text"
                      autoComplete="given-name"
                      className="input-modal"
                      disabled={modal === "submitting"}
                      {...register("firstName")}
                    />
                  </Field>
                  <Field label="Work email" error={errors.email?.message}>
                    <input
                      type="email"
                      autoComplete="email"
                      className="input-modal"
                      disabled={modal === "submitting"}
                      {...register("email")}
                    />
                  </Field>
                  <Field label="Company name" error={errors.company?.message}>
                    <input
                      type="text"
                      autoComplete="organization"
                      className="input-modal"
                      disabled={modal === "submitting"}
                      {...register("company")}
                    />
                  </Field>
                  <Field label="Role" error={errors.role?.message}>
                    <select
                      className="input-modal"
                      disabled={modal === "submitting"}
                      {...register("role")}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <label className="flex items-start gap-2 pt-1 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      disabled={modal === "submitting"}
                      {...register("followUp")}
                    />
                    <span>
                      Yes, I&apos;d like our team to follow up about a
                      scorecard review
                    </span>
                  </label>

                  {serverError ? (
                    <p className="text-sm text-[var(--maroon)]">{serverError}</p>
                  ) : null}

                  <div className="flex flex-col-reverse md:flex-row gap-2 pt-3">
                    <button
                      type="button"
                      onClick={dismiss}
                      disabled={modal === "submitting"}
                      className="px-4 py-2.5 text-sm text-gray-600 hover:text-[var(--navy)] disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={modal === "submitting"}
                      className="flex-1 px-4 py-2.5 bg-[var(--orange)] text-white rounded-md font-semibold hover:opacity-90 disabled:opacity-60"
                    >
                      {modal === "submitting"
                        ? "Preparing your report…"
                        : "Get my report"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
          <style jsx>{`
            .input-modal {
              width: 100%;
              padding: 0.55rem 0.75rem;
              border: 1px solid var(--border);
              border-radius: 0.375rem;
              font-size: 0.95rem;
              background: white;
            }
            .input-modal:focus {
              outline: 2px solid var(--orange);
              outline-offset: 1px;
            }
            .input-modal:disabled {
              background: #f9fafb;
              opacity: 0.7;
            }
          `}</style>
        </div>
      ) : null}
    </>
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
    <div>
      <label className="block text-xs font-medium text-[var(--navy)] mb-1">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-[var(--maroon)] mt-1">{error}</p>
      ) : null}
    </div>
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onloadend = () => {
      const result = r.result as string;
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
