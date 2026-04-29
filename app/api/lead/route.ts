import { NextResponse } from "next/server";
import { Resend } from "resend";
import { leadPayloadSchema, payrollBand } from "@/lib/leadSchema";

export const runtime = "nodejs";

const FROM =
  process.env.RESEND_FROM_EMAIL || "The Melsoft team <team@melsoft.org>";
const CALENDLY = "https://calendly.com/melsoft/strategy";

function emailHtml(
  firstName: string,
  followUp: boolean,
  absorptionRate: number,
): string {
  const followUpLine = followUp
    ? `<p>Someone from our team will be in touch in the next business day about the scorecard review you asked for.</p>`
    : `<p>No follow-up from us — but if you ever want to compare notes on your actual cohort plan, our calendar is open: <a href="${CALENDLY}">${CALENDLY}</a></p>`;

  const absorptionNote =
    absorptionRate === 0
      ? `<p>One thing worth modelling next: your report shows 0 absorption bonus because we defaulted to 0% absorption rate. If your company has hired any unemployed learners into permanent roles in the past year, even a 1–2% rate adds points. The Advanced options on the calculator let you model this in 30 seconds.</p>`
      : "";

  return `
<div style="font-family: -apple-system, system-ui, sans-serif; color:#1a2b4a; max-width: 560px;">
  <p>Hi ${escapeHtml(firstName)},</p>
  <p>Thanks for using our B-BBEE scorecard tool. Your report is attached.</p>
  <p>A quick note — the calculator gives you a planning view based on the 2019 Amended Generic Codes. For an audit-grade calculation, you'll want a SANAS-accredited verifier. Happy to recommend ones we've worked with if useful.</p>
  ${followUpLine}
  ${absorptionNote}
  <p>One thing the calculator surfaces that most CHROs miss: Melsoft is a 100% Black Women-owned, 100% Black Youth-owned EME Empowering Supplier at Level 1. That ownership profile triggers four separate Preferential Procurement sub-indicators on your scorecard, not one — which is why the procurement number on your report differs from what a generic Level 1 supplier would deliver.</p>
  <p style="margin-top: 24px;">
    The Melsoft team<br/>
    <a href="https://melsoft.org">melsoft.org</a>
  </p>
</div>`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] || c,
  );
}

async function postToBitrix(payload: Record<string, unknown>) {
  const url = process.env.BITRIX_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Bitrix webhook failed", err);
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = leadPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message || "Invalid input" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const apiKey = process.env.RESEND_API_KEY;

  // Send email with PDF attachment
  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      await resend.emails.send({
        from: FROM,
        to: data.email,
        subject:
          "Your B-BBEE scorecard report — from the Melsoft team.",
        html: emailHtml(
          data.firstName,
          data.followUp,
          data.inputs.absorptionRate,
        ),
        attachments: [
          {
            filename: data.fileName,
            content: data.pdfBase64,
          },
        ],
      });
    } catch (err) {
      console.error("Resend send failed", err);
      return NextResponse.json(
        { error: "Couldn't send the email. Please try again." },
        { status: 502 },
      );
    }
  } else {
    console.warn("RESEND_API_KEY not set — skipping email send");
  }

  // Push to Bitrix24 — generic "Calculator Leads" pipeline.
  // Owner is configurable via BITRIX_LEAD_OWNER_ID so the team can route
  // internally without changing code; falls back to the shared queue.
  const inputsLine = [
    `Payroll: ${data.inputs.payroll}`,
    `Headcount: ${data.inputs.headcount}`,
    `SD spend: ${data.inputs.spendPercent}% (R${data.inputs.spendRand})`,
    `Accreditation: ${data.inputs.accreditation}`,
    `Supplier level: ${data.inputs.supplierLevel}`,
    `SD points: ${data.inputs.sdPoints.toFixed(2)}/25`,
    `Procurement recognition: R${data.inputs.procurementRand.toFixed(0)}`,
  ].join(" · ");

  await postToBitrix({
    source: "BBBEE Calculator",
    pipeline: "Calculator Leads",
    submittedAt: new Date().toISOString(),
    firstName: data.firstName,
    email: data.email,
    company: data.company,
    role: data.role,
    followUp: data.followUp,
    companySizeBand: payrollBand(data.inputs.payroll),
    inputs: data.inputs,
    dealDescription: inputsLine,
    createTask: data.followUp,
    taskOwnerId: process.env.BITRIX_LEAD_OWNER_ID || null,
    taskDeadline: "next_business_day",
    taskNote: data.followUp
      ? "Calculator lead — opted in for review. Route from Calculator Leads queue."
      : null,
  });

  return NextResponse.json({ ok: true });
}
