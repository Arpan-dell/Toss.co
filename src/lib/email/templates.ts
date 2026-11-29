// Branded transactional emails. Pure functions (no I/O) so they can be unit-tested; email clients
// ignore <style> blocks and dark-mode CSS, so everything is inline and table-based.

import { APP_URL, SITE_URL } from "../site";
import { moneyIn } from "../region-format";

export const SITE = SITE_URL;
const APP = APP_URL;

export interface Email {
  subject: string;
  html: string;
  text: string;
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// in the business's currency (rupees unless told otherwise; subscriptions outside India are in US dollars)
const inr = (n: number, currency?: string) => moneyIn(n, currency ?? 'INR');
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

type Row = [label: string, value: string];

/** One email: dark Toss header, a heading, paragraphs, an optional facts table and a button. */
export function layout(o: { preheader: string; heading: string; paragraphs: string[]; rows?: Row[]; cta?: { label: string; url: string }; tone?: "good" | "warn" | "bad" }): Omit<Email, "subject"> {
  const accent = o.tone === "bad" ? "#e5484d" : o.tone === "warn" ? "#f5a524" : "#02a9a1";
  const rows = (o.rows ?? [])
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px;width:42%">${escapeHtml(k)}</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:600">${escapeHtml(v)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f3f4f6;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(o.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#050507;padding:22px 28px;border-bottom:3px solid ${accent}"><img src="${SITE}/brand/toss-wordmark.png" alt="Toss" height="34" style="display:block;height:34px"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font-size:21px;line-height:1.3;color:#111827">${escapeHtml(o.heading)}</h1>
${o.paragraphs.map((p) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#374151">${p}</p>`).join("")}
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">${rows}</table>` : ""}
${o.cta ? `<p style="margin:22px 0 4px"><a href="${o.cta.url}" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:999px">${escapeHtml(o.cta.label)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 28px;background:#f9fafb;color:#9ca3af;font-size:12px">Toss · smart laundry pickups · <a href="${SITE}" style="color:#9ca3af">${SITE.replace(/^https?:\/\//, "")}</a><!--UNSUBSCRIBE--></td></tr>
</table></td></tr></table></body></html>`;
  const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const text = [
    o.heading,
    "",
    ...o.paragraphs.map(strip),
    ...(o.rows?.length ? ["", ...o.rows.map(([k, v]) => `${k}: ${v}`)] : []),
    ...(o.cta ? ["", `${o.cta.label}: ${o.cta.url}`] : []),
    "",
    `Toss · ${SITE}`,
  ].join("\n");
  return { html, text };
}

const e = escapeHtml;
const mail = (subject: string, body: ReturnType<typeof layout>): Email => ({ ...body, subject });

// ---------- to the Toss owner ----------

export const ownerNewBusiness = (b: { name: string; joinCode: string; managerEmail: string; pricePerKg: number; trialEndsAt?: string; rate?: string; country?: string }) =>
  mail(
    `🎉 New business on Toss: ${b.name}`,
    layout({
      preheader: `${b.name} just registered and started a free trial.`,
      heading: "A new laundry joined Toss",
      paragraphs: [`<b>${e(b.name)}</b> registered and started their free trial.`],
      rows: [
        ["Business ID", b.joinCode],
        ["Manager", b.managerEmail],
        ["Price", b.rate ?? `₹${b.pricePerKg}/kg`],
        ...(b.country && b.country !== "IN" ? ([["Country", b.country]] as Row[]) : []),
        ...(b.trialEndsAt ? ([["Trial ends", day(b.trialEndsAt)]] as Row[]) : []),
      ],
      cta: { label: "Open owner dashboard", url: `${APP}/owner` },
    }),
  );

export const ownerPaymentToReview = (p: { currency?: string; business: string; joinCode: string; months: number; amount: number; discountPct: number; ref: string }) =>
  mail(
    `💳 Subscription payment to confirm: ${p.business} · ${inr(p.amount, p.currency)}`,
    layout({
      preheader: `${p.business} paid ${inr(p.amount, p.currency)} for ${p.months} month(s). Check your UPI app and approve it.`,
      heading: "A subscription payment is waiting for you",
      paragraphs: [`<b>${e(p.business)}</b> says they paid. Check the UPI reference in your UPI app, then approve or reject it.`],
      rows: [
        ["Amount", inr(p.amount, p.currency)],
        ["Plan", `${p.months} month${p.months > 1 ? "s" : ""}${p.discountPct ? ` (${p.discountPct}% off)` : ""}`],
        ["UPI reference", p.ref],
        ["Business ID", p.joinCode],
      ],
      cta: { label: "Review payment", url: `${APP}/owner/payments` },
    }),
  );

export const ownerClosureRequest = (b: { name: string; joinCode: string; managerEmail: string; reason: string }) =>
  mail(
    `⚠️ Removal request: ${b.name}`,
    layout({
      preheader: `${b.name} asked to close their business on Toss.`,
      heading: "A business asked to be removed",
      paragraphs: [`<b>${e(b.name)}</b> asked to close their business on Toss.`, b.reason ? `Their reason: “${e(b.reason)}”` : "They didn't give a reason."],
      rows: [
        ["Business ID", b.joinCode],
        ["Manager", b.managerEmail],
      ],
      cta: { label: "Open businesses", url: `${APP}/owner` },
      tone: "warn",
    }),
  );

export const ownerBusinessLapsed = (b: { name: string; joinCode: string; managerEmail: string; wasTrial: boolean }) =>
  mail(
    `⏰ ${b.name}'s ${b.wasTrial ? "trial" : "subscription"} has ended`,
    layout({
      preheader: `${b.name} has moved to Toss Free until they renew.`,
      heading: `${b.name}'s ${b.wasTrial ? "free trial" : "subscription"} ended`,
      paragraphs: ["They're on Toss Free now: their customers are served as usual, and the Pro tools are off until they pay. We've emailed them how to upgrade."],
      rows: [
        ["Business ID", b.joinCode],
        ["Manager", b.managerEmail],
      ],
      cta: { label: "Open owner dashboard", url: `${APP}/owner` },
      tone: "warn",
    }),
  );

// ---------- to a customer ----------

export const customerInvoice = (d: {
  number: string;
  business: { name: string };
  customer: { name?: string };
  order: { label: string; weightKg: number; total: number; discountPct?: number; completedAt?: string; tip?: number };
  payment: { method: string; paidAt?: string };
  region?: { currency: string; unit?: "kg" | "lb" };
  rateUrl?: string;
}) =>
  mail(
    `Your invoice from ${d.business.name} · ${inr(d.order.total + (d.order.tip ?? 0), d.region?.currency)} paid`,
    layout({
      preheader: `Invoice ${d.number} for your laundry pickup is attached.`,
      heading: `Thanks${d.customer.name ? `, ${d.customer.name.split(" ")[0]}` : ""}! Your payment is received`,
      paragraphs: [
        `Your invoice from <b>${e(d.business.name)}</b> is attached as a PDF. You can also download it anytime from your Toss dashboard.`,
        ...(d.rateUrl ? [`⭐ How did we do? <a href="${e(d.rateUrl)}">Rate this pickup</a> (it takes one tap).`] : []),
      ],
      rows: [
        ["Invoice", d.number],
        ["Pickup", d.order.label],
        ["Weight", d.region?.unit === "lb" ? `${(d.order.weightKg / 0.45359237).toFixed(1)} lb` : `${d.order.weightKg.toFixed(2)} kg`],
        ["Amount paid", `${inr(d.order.total + (d.order.tip ?? 0), d.region?.currency)}${d.order.discountPct ? ` (${d.order.discountPct}% off)` : ""}`],
        ["Paid by", d.payment.method],
        ...(d.payment.paidAt ? ([["Paid on", day(d.payment.paidAt)]] as Row[]) : []),
      ],
      cta: { label: "View your orders", url: `${APP}/app/orders` },
      tone: "good",
    }),
  );

export const customerPaymentReminder = (p: { currency?: string; business: string; name?: string; orderNo: number; amount: number; note?: string }) =>
  mail(
    `Reminder: ${inr(p.amount, p.currency)} due for your ${p.business} pickup`,
    layout({
      preheader: `Pickup #${p.orderNo}: ${inr(p.amount, p.currency)} is due. Pay by UPI in a few taps.`,
      heading: `Hi${p.name ? ` ${p.name.split(" ")[0]}` : ""}, a friendly reminder`,
      paragraphs: [
        `Your laundry pickup #${p.orderNo} from <b>${e(p.business)}</b> is done and <b>${inr(p.amount, p.currency)}</b> is due.`,
        ...(p.note ? [e(p.note)] : []),
        "Open your Toss dashboard to pay with any UPI app. It takes a few seconds.",
      ],
      cta: { label: "Pay now", url: `${APP}/app` },
      tone: "warn",
    }),
  );

// ---------- to a business manager ----------

export const managerWelcome = (b: { name: string; joinCode: string; trialEndsAt?: string }) =>
  mail(
    `Welcome to Toss, ${b.name}! 🎉`,
    layout({
      preheader: `Your Business ID is ${b.joinCode}. Your free trial has started.`,
      heading: `${b.name} is live on Toss`,
      paragraphs: [
        "Your free trial has started. Here's how to get going:",
        "1. Share your <b>Business ID</b> with customers. They enter it after signing up.<br>2. Add your drivers on <b>Fleet</b> (name + mobile number).<br>3. Set your store address on <b>Business</b>, so every driver route ends there.",
      ],
      rows: [
        ["Business ID", b.joinCode],
        ...(b.trialEndsAt ? ([["Free trial until", day(b.trialEndsAt)]] as Row[]) : []),
      ],
      cta: { label: "Open your dashboard", url: `${APP}/admin` },
    }),
  );

export const managerPaymentReceived = (p: { currency?: string; business: string; months: number; amount: number; discountPct: number; ref: string }) =>
  mail(
    `We got your Toss payment of ${inr(p.amount, p.currency)}`,
    layout({
      preheader: "Toss will confirm it shortly and extend your plan.",
      heading: "Payment received, confirming it now",
      paragraphs: [`Thanks! We'll check your UPI payment and extend <b>${e(p.business)}</b>'s plan. You'll get another email once it's confirmed.`],
      rows: [
        ["Amount", inr(p.amount, p.currency)],
        ["Plan", `${p.months} month${p.months > 1 ? "s" : ""}${p.discountPct ? ` (${p.discountPct}% off)` : ""}`],
        ["UPI reference", p.ref],
      ],
      cta: { label: "View billing", url: `${APP}/admin/billing` },
    }),
  );

export const managerPaymentApproved = (p: { currency?: string; business: string; months: number; amount: number; paidUntil?: string }) =>
  mail(
    `✅ Toss subscription renewed${p.paidUntil ? ` until ${day(p.paidUntil)}` : ""}`,
    layout({
      preheader: `Your payment of ${inr(p.amount, p.currency)} is confirmed.`,
      heading: "Your subscription is renewed",
      paragraphs: [`Your payment for <b>${e(p.business)}</b> is confirmed. Thank you for using Toss!`],
      rows: [
        ["Amount", inr(p.amount, p.currency)],
        ["Added", `${p.months} month${p.months > 1 ? "s" : ""}`],
        ...(p.paidUntil ? ([["Paid until", day(p.paidUntil)]] as Row[]) : []),
      ],
      cta: { label: "Open your dashboard", url: `${APP}/admin` },
      tone: "good",
    }),
  );

export const managerPaymentRejected = (p: { currency?: string; business: string; amount: number; ref: string }) =>
  mail(
    `Your Toss payment couldn't be confirmed`,
    layout({
      preheader: `We couldn't find a UPI payment with reference ${p.ref}.`,
      heading: "We couldn't confirm your payment",
      paragraphs: [
        `We couldn't find your payment of <b>${inr(p.amount, p.currency)}</b> for ${e(p.business)}. Please check the reference in your payment app or receipt and submit it again.`,
      ],
      rows: [["UPI reference you entered", p.ref]],
      cta: { label: "Go to billing", url: `${APP}/admin/billing` },
      tone: "bad",
    }),
  );

/** Renewal reminders. daysLeft 0 means it has ended. */
export const managerPlanReminder = (p: { currency?: string; business: string; kind: "TRIAL" | "ACTIVE"; daysLeft: number; until?: string; monthlyPrice: number; bestDiscount: number }) => {
  const what = p.kind === "TRIAL" ? "free trial" : "subscription";
  const ended = p.daysLeft <= 0;
  const when = p.daysLeft === 1 ? "tomorrow" : `in ${p.daysLeft} days`;
  return mail(
    ended ? `⛔ Your Toss ${what} has ended` : `⏰ Your Toss ${what} ends ${when}`,
    layout({
      preheader: ended ? "You're on Toss Free. Upgrade to turn the Pro tools back on." : `Renew before ${p.until ? day(p.until) : "it ends"} to keep the Pro tools on.`,
      heading: ended ? `Your ${what} has ended` : `Your ${what} ends ${when}`,
      paragraphs: [
        ended
          ? `<b>${e(p.business)}</b> is now on Toss Free. Pickups, dispatch and payments keep working for your customers; Toss AI, analytics and Excel export are off until you upgrade. Your data is safe.`
          : `Renew <b>${e(p.business)}</b> to keep Toss AI, analytics and the other Pro tools on. Pickups keep running either way.`,
        p.bestDiscount > 0 ? `Tip: paying for several months at once saves up to <b>${p.bestDiscount}%</b>.` : "",
      ].filter(Boolean),
      rows: [
        ["Plan", `${inr(p.monthlyPrice, p.currency)}/month`],
        ...(p.until ? ([[ended ? "Ended on" : "Ends on", day(p.until)]] as Row[]) : []),
      ],
      cta: { label: ended ? "Upgrade to Pro" : "Renew", url: `${APP}/admin/billing` },
      tone: ended ? "bad" : "warn",
    }),
  );
};

export const managerSuspended = (p: { business: string; suspended: boolean }) =>
  mail(
    p.suspended ? `Your business on Toss has been suspended` : `Your business on Toss is active again`,
    layout({
      preheader: p.suspended ? "Contact Toss to resolve it." : "Your dashboard is unlocked.",
      heading: p.suspended ? `${p.business} is suspended` : `${p.business} is active again`,
      paragraphs: [p.suspended ? "Toss has suspended your business. Reply to this email to resolve it." : "Your dashboard is unlocked. Welcome back!"],
      cta: { label: "Open your dashboard", url: `${APP}/admin` },
      tone: p.suspended ? "bad" : "good",
    }),
  );

// The owner changed a business's free trial: extended it, or ended it early.
export const managerTrialChanged = (p: { business: string; until: string; ended: boolean }) =>
  mail(
    p.ended ? `Your Toss free trial has ended` : `Your Toss free trial now runs until ${day(p.until)}`,
    layout({
      preheader: p.ended ? "Pickups and payments keep working; Pro tools need a plan." : "Every Pro feature stays on until then.",
      heading: p.ended ? `${p.business}'s trial has ended` : `More time to try Toss`,
      paragraphs: [
        p.ended
          ? `Toss has ended the free trial for <b>${e(p.business)}</b>. Pickups, driver dispatch, payments and orders keep working on Toss Free. Subscribe to turn the Pro tools back on.`
          : `Toss has extended the free trial for <b>${e(p.business)}</b> until <b>${day(p.until)}</b>. Every Pro feature stays on until then.`,
      ],
      cta: p.ended ? { label: "See plans", url: `${APP}/admin/billing` } : { label: "Open your dashboard", url: `${APP}/admin` },
      tone: p.ended ? "warn" : "good",
    }),
  );

export const managerClosureReceived = (b: { name: string }) =>
  mail(
    `We received your request to close ${b.name}`,
    layout({
      preheader: "Toss will contact you to complete it.",
      heading: "Your removal request is in",
      paragraphs: [
        `We've received your request to close <b>${e(b.name)}</b> on Toss. We'll contact you to complete it.`,
        "Changed your mind? Just reply to this email.",
      ],
      tone: "warn",
    }),
  );

// ---------- to anyone with an account ----------

export const passwordResetEmail = (p: { link: string; minutes: number }) =>
  mail(
    "Reset your Toss password",
    layout({
      preheader: `This link works once and expires in ${p.minutes} minutes.`,
      heading: "Reset your password",
      paragraphs: [
        `Someone (hopefully you) asked to reset the password for your Toss account. The link below works once and expires in <b>${p.minutes} minutes</b>.`,
        "Didn't ask for this? Ignore this email: your password stays the same.",
      ],
      cta: { label: "Choose a new password", url: p.link },
    }),
  );

// ---------- "Get a Toss basket" requests ----------

export const ownerBasketRequest = (r: { name: string; phone?: string; email?: string; city?: string; colour: string; quantity: number; message?: string }) =>
  mail(
    `Basket request: ${r.name}${r.city ? ` (${r.city})` : ""}`,
    layout({
      preheader: `${r.name} wants ${r.quantity} Toss basket${r.quantity > 1 ? "s" : ""} in ${r.colour}.`,
      heading: "Someone wants a Toss basket",
      paragraphs: [
        `${e(r.name)} asked whether a Toss basket is available. Reply to this email${r.email ? "" : " or call them"} to confirm availability, price and delivery.`,
        ...(r.message ? [`<i>“${e(r.message)}”</i>`] : []),
      ],
      rows: [
        ["Name", r.name],
        ...(r.phone ? ([["Mobile", r.phone]] as Row[]) : []),
        ...(r.email ? ([["Email", r.email]] as Row[]) : []),
        ...(r.city ? ([["City / area", r.city]] as Row[]) : []),
        ["Colour", r.colour],
        ["How many", String(r.quantity)],
      ],
    }),
  );

export const customerBasketRequestReceived = (r: { name: string; colour: string; quantity: number }) =>
  mail(
    "We got your Toss basket request",
    layout({
      preheader: "We'll get back to you about availability soon.",
      heading: `Thanks, ${r.name.split(" ")[0]}!`,
      paragraphs: [
        `We've got your request for ${r.quantity} Toss basket${r.quantity > 1 ? "s" : ""} in <b>${e(r.colour)}</b>. We'll reply to this email (or call you) about availability, price and delivery.`,
        "Questions in the meantime? Just reply to this email.",
      ],
    }),
  );

/** A business asked about Toss through the home page pop-up. */
export const ownerBusinessLead = (r: { name: string; business: string; kind: string; phone: string; email?: string; city?: string; message?: string }) =>
  mail(
    `Business enquiry: ${r.business} (${r.kind})`,
    layout({
      preheader: `${r.name} from ${r.business} wants to hear about Toss.`,
      heading: "A business wants to hear about Toss",
      paragraphs: [
        `${e(r.name)} from <b>${e(r.business)}</b> filled in the enquiry form on the website. Call them${r.email ? " or reply to this email" : ""}.`,
        ...(r.message ? [`<i>“${e(r.message)}”</i>`] : []),
      ],
      rows: [
        ["Name", r.name],
        ["Business", r.business],
        ["Type", r.kind],
        ["Mobile", r.phone],
        ...(r.email ? ([["Email", r.email]] as Row[]) : []),
        ...(r.city ? ([["City / area", r.city]] as Row[]) : []),
      ],
    }),
  );

/** Daily: supplies that dropped below the level the manager set (Toss Pro). */
export const managerLowStock = (p: { business: string; items: { name: string; left: string; reorder?: string }[] }) =>
  mail(
    p.items.length === 1 ? `🧴 ${p.items[0].name} is running low` : `🧴 ${p.items.length} supplies are running low`,
    layout({
      preheader: `${p.items.map((i) => i.name).join(", ")}: time to reorder.`,
      heading: "Time to reorder",
      paragraphs: [
        `These supplies at <b>${e(p.business)}</b> dropped below the level you set. Stock comes down as pickups are completed, so they'll run out at this pace.`,
        ...p.items.filter((i) => i.reorder).map((i) => `<a href="${e(i.reorder!)}">Reorder ${e(i.name)} on WhatsApp</a>`),
      ],
      rows: p.items.map((i) => [i.name, `${i.left} left`] as Row),
      cta: { label: "Open Supplies", url: `${APP}/admin/stock` },
      tone: "warn",
    }),
  );

/** Daily: picked-up orders past the laundry's promised turnaround and not marked ready (Toss Pro). */
export const managerLateOrders = (p: { business: string; orders: { label: string; late: string }[] }) =>
  mail(
    `⏰ ${p.orders.length} order${p.orders.length === 1 ? " is" : "s are"} past your promised time`,
    layout({
      preheader: "Mark them ready when they're done, so customers hear about it.",
      heading: "Running late",
      paragraphs: [
        `These pickups at <b>${e(p.business)}</b> are past the turnaround you promise and not marked ready yet. When they're done, tap <b>Mark ready</b> and the customer is told on Telegram.`,
      ],
      rows: p.orders.map((o) => [o.label, o.late] as Row),
      cta: { label: "Open the live board", url: `${APP}/admin` },
      tone: "warn",
    }),
  );

// ---------- privacy: data deletion requests ----------
export const ownerDeletionRequest = (r: { email: string; name?: string; role: string; details?: string; id: number }) =>
  mail(`Data deletion request #${r.id}: ${r.email}`, layout({
    preheader: `${r.email} asked for their data to be deleted.`,
    heading: "Someone asked for their data to be deleted",
    paragraphs: [
      "Reply within 30 days. Delete or anonymise their personal details; invoices the law requires you to keep can stay, with a note of why.",
    ],
    rows: [["Request", `#${r.id}`], ["Email", r.email], ["Name", r.name || "—"], ["Account", r.role], ["Details", r.details || "—"]],
    cta: { label: "Open privacy requests", url: `${APP}/owner/privacy` },
    tone: "warn",
  }));

export const deletionRequestReceived = (r: { id: number }) =>
  mail("We got your data deletion request", layout({
    preheader: "We'll confirm when it's done, within 30 days.",
    heading: "We got your request",
    paragraphs: [
      `Your request to delete your data is number <b>#${r.id}</b>. We'll check it's really you, then delete your personal details and confirm by email within 30 days.`,
      "Invoices a laundry must keep by law stay on record, with your name removed where the law allows.",
      "Didn't ask for this? Reply to this email and we'll stop.",
    ],
  }));
