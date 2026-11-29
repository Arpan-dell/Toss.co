"use server";

import { LEAD_KINDS } from "../lead-kinds";
import { ownerEmail, sendEmail } from "../email/mailer";
import { ownerBusinessLead } from "../email/templates";
import { logError } from "../log";
import { formatPhone, normalizePhone } from "../phone";
import { allow, clientIp } from "../rate-limit";
import { isSupabaseConfigured, supabaseAdmin } from "../supabase/admin";
import { text, type FormState } from "./shared";

// "Are you a business?" enquiry from the home page pop-up. Saved in business_leads and emailed to the owner.
// Same guards as the basket form: a honeypot field and a per-IP limit.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitLead(_prev: FormState, formData: FormData): Promise<FormState> {
  if (text(formData, "company")) return { message: "Thanks! Our team will contact you soon." };

  const name = text(formData, "name").replace(/\s+/g, " ");
  const business = text(formData, "business").replace(/\s+/g, " ");
  const kind = text(formData, "kind") as keyof typeof LEAD_KINDS;
  const email = text(formData, "email").toLowerCase();
  const city = text(formData, "city").slice(0, 80);
  const message = text(formData, "message").slice(0, 500);

  if (name.length < 2 || name.length > 80) return { error: "Please enter your name." };
  if (business.length < 2 || business.length > 120) return { error: "Please enter your business name." };
  if (!Object.hasOwn(LEAD_KINDS, kind)) return { error: "Choose what kind of business it is." };
  const phone = normalizePhone(text(formData, "phone"));
  if (!phone) return { error: "Please enter a valid mobile number, like 98765 43210." };
  if (email && (!EMAIL.test(email) || email.length > 254)) return { error: "That email doesn't look right." };
  if (formData.get("consent") !== "yes") return { error: "Tick the box so our team can contact you." };
  if (!(await allow("leadIp", await clientIp()))) return { error: "We've already got your details. Our team will be in touch soon." };

  if (isSupabaseConfigured()) {
    const { error } = await supabaseAdmin()
      .from("business_leads")
      .insert({ name, business, kind, phone, email: email || null, city: city || null, message: message || null });
    if (error) logError("saving business lead failed", error);
  }
  const sent = await sendEmail(
    ownerEmail(),
    ownerBusinessLead({ name, business, kind: LEAD_KINDS[kind], phone: formatPhone(phone), email: email || undefined, city: city || undefined, message: message || undefined }),
    { replyTo: email || undefined },
  );
  if (!sent) logError("business lead email to owner not sent");

  return { message: `Thanks, ${name.split(" ")[0]}! Our team will contact you soon.` };
}
