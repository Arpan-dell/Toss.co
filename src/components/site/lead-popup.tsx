"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Buildings, X } from "@phosphor-icons/react";
import { submitLead } from "@/lib/actions/lead";
import type { FormState } from "@/lib/actions/shared";
import { LEAD_KINDS } from "@/lib/lead-kinds";

// "Own a hotel or a business?" A small card that pops up when the home page opens; its button slides in a
// sidebar with the enquiry form. Closing the card hides it for the rest of the visit, sending the form hides it
// for good on this browser. The owner switches the whole thing on and off from the owner dashboard.

const SEEN = "toss-lead-popup";
const field =
  "w-full rounded-[8px] border border-border-strong bg-surface-solid px-3.5 py-3 text-base text-fg placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgb(var(--accent-rgb)/0.2)] focus:outline-none";
const label = "mb-1.5 block text-sm font-medium text-fg";

function remember(storage: "session" | "local") {
  try {
    (storage === "local" ? localStorage : sessionStorage).setItem(SEEN, "1");
  } catch {} // private mode: it just shows again next time
}

export function LeadPopup() {
  const [show, setShow] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(submitLead, {});

  useEffect(() => {
    let seen = false;
    try {
      seen = !!(sessionStorage.getItem(SEEN) || localStorage.getItem(SEEN));
    } catch {}
    if (seen) return;
    const t = setTimeout(() => setShow(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (state.message) remember("local");
  }, [state.message]);

  const dismiss = () => {
    setShow(false);
    remember("session");
  };
  const open = () => {
    setShow(false);
    drawer.current?.showModal();
  };

  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.div
            role="region"
            aria-label="Business enquiry"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-x-4 bottom-4 z-50 rounded-[12px] border border-border bg-surface-solid p-5 shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[360px]"
          >
            <button type="button" onClick={dismiss} aria-label="Close" className="absolute top-3 right-3 rounded-full p-1.5 text-muted transition-colors hover:bg-ink/5 hover:text-fg">
              <X size={18} />
            </button>
            <Buildings size={28} weight="duotone" className="text-accent" />
            <p className="mt-3 pr-6 text-lg leading-snug font-semibold text-fg">Own a hotel or a business?</p>
            <p className="mt-1.5 text-sm leading-relaxed text-secondary">If you&apos;re interested in Toss, fill in a short form and our team will contact you.</p>
            <div className="mt-4 flex items-center gap-3">
              <button type="button" onClick={open} className="btn-primary rounded-full px-5 py-2.5 text-sm font-semibold">
                Fill the form
              </button>
              <button type="button" onClick={dismiss} className="text-sm text-muted transition-colors hover:text-fg">
                Not now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* native modal: focus trap, Esc to close and the backdrop come with it; a click on the backdrop closes it too */}
      <dialog
        ref={drawer}
        aria-labelledby="lead-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-md overflow-y-auto border-l border-border bg-bg p-0 text-fg backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">For businesses</p>
              <h2 id="lead-title" className="mt-2 text-2xl font-black tracking-tight">
                Talk to the Toss team
              </h2>
            </div>
            <button type="button" onClick={() => drawer.current?.close()} aria-label="Close" className="rounded-full p-1.5 text-muted transition-colors hover:bg-ink/5 hover:text-fg">
              <X size={20} />
            </button>
          </div>

          {state.message ? (
            <div role="status" className="mt-8 rounded-[10px] border border-l-4 border-border border-l-good bg-surface-solid p-6">
              <p className="font-mono text-[11px] tracking-[0.14em] text-good uppercase">Sent</p>
              <p className="mt-2 text-lg font-semibold text-fg">{state.message}</p>
            </div>
          ) : (
            <form action={action} className="mt-8 space-y-5">
              <div>
                <label htmlFor="ld-name" className={label}>
                  Your name <span className="text-critical">*</span>
                </label>
                <input id="ld-name" name="name" autoComplete="name" required minLength={2} maxLength={80} className={field} />
              </div>
              <div>
                <label htmlFor="ld-business" className={label}>
                  Business name <span className="text-critical">*</span>
                </label>
                <input id="ld-business" name="business" autoComplete="organization" required minLength={2} maxLength={120} className={field} />
              </div>
              <div>
                <label htmlFor="ld-kind" className={label}>
                  Type of business <span className="text-critical">*</span>
                </label>
                <select id="ld-kind" name="kind" required defaultValue="" className={field}>
                  <option value="" disabled>
                    Choose one
                  </option>
                  {Object.entries(LEAD_KINDS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ld-phone" className={label}>
                  Mobile number <span className="text-critical">*</span>
                </label>
                <input id="ld-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" required minLength={10} maxLength={16} className={field} />
              </div>
              <div>
                <label htmlFor="ld-email" className={label}>
                  Email <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="ld-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} className={field} />
              </div>
              <div>
                <label htmlFor="ld-city" className={label}>
                  City <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="ld-city" name="city" autoComplete="address-level2" maxLength={80} className={field} />
              </div>
              <div>
                <label htmlFor="ld-msg" className={label}>
                  Anything we should know? <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea id="ld-msg" name="message" rows={3} maxLength={500} className={field} placeholder="Rooms, daily laundry load, best time to call…" />
              </div>
              <label className="flex items-start gap-2.5 text-sm text-secondary">
                <input type="checkbox" name="consent" value="yes" required className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" />
                <span>
                  Toss may contact me about this enquiry, as set out in the{" "}
                  <Link href="/privacy" className="text-accent underline-offset-4 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {/* honeypot: hidden from people, irresistible to bots */}
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="ld-company">Company</label>
                <input id="ld-company" name="company" tabIndex={-1} autoComplete="off" />
              </div>
              {state.error && (
                <p role="alert" className="rounded-[8px] border border-critical/30 bg-critical-bg px-3 py-2 text-sm text-critical">
                  {state.error}
                </p>
              )}
              <button type="submit" disabled={pending} className="btn-primary w-full rounded-full px-6 py-3.5 text-base font-semibold disabled:opacity-70">
                {pending ? "Sending…" : "Send"}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
