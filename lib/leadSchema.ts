import { z } from "zod";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.za",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "protonmail.com",
  "mail.com",
  "gmx.com",
  "yandex.com",
]);

export const ROLES = [
  "CHRO",
  "Head of L&D",
  "Transformation Officer",
  "CFO",
  "Procurement",
  "Other",
] as const;

export type Role = (typeof ROLES)[number];

const workEmail = z
  .string()
  .trim()
  .email("Please enter a valid email address.")
  .refine((email) => {
    const domain = email.split("@")[1]?.toLowerCase();
    return domain ? !FREE_EMAIL_DOMAINS.has(domain) : false;
  }, {
    message:
      "Please use your work email so we can send the report to your team's domain.",
  });

export const leadSchema = z.object({
  firstName: z.string().trim().min(2, "Please enter your first name."),
  email: workEmail,
  company: z.string().trim().min(2, "Please enter your company name."),
  role: z.enum(ROLES),
  followUp: z.boolean(),
});

export type LeadFormData = z.infer<typeof leadSchema>;

export const leadPayloadSchema = leadSchema.extend({
  pdfBase64: z.string().min(1),
  fileName: z.string().min(1),
  inputs: z.object({
    payroll: z.number(),
    headcount: z.number(),
    spendPercent: z.number(),
    spendRand: z.number(),
    accreditation: z.string(),
    supplierLevel: z.string(),
    sdPoints: z.number(),
    procurementRand: z.number(),
    absorptionRate: z.number(),
  }),
});

export type LeadPayload = z.infer<typeof leadPayloadSchema>;

export function payrollBand(payroll: number): string {
  if (payroll < 10_000_000) return "<R10m";
  if (payroll < 50_000_000) return "R10–50m";
  if (payroll < 250_000_000) return "R50–250m";
  return "R250m+";
}
