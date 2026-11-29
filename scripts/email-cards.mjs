// Email cards for promotional emails -> public/brand/email/*.png (600x600, saved at 2x).
// Run: npm i --no-save puppeteer-core && node scripts/email-cards.mjs "$PWD" <temp dir>   (needs Chrome installed)
// Renders the email cards to PNG: every card 600x600 (saved at 2x). Usage: node cards.mjs <web dir> <tmp dir>
import puppeteer from "puppeteer-core";
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [web, tmp] = process.argv.slice(2);
const out = `${web}/public/brand/email`;
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (f.endsWith(".png")) unlinkSync(`${out}/${f}`);
const img = (p) => pathToFileURL(`${web}/public/${p}`).href;
const ic = (n) => `<i class="ph-duotone ph-${n}"></i>`;
// the logo is two layers (letters + teal shirt), like the site's <Logo>; white letters on dark cards
const logo = (dark) =>
  `<span class="logo"><img src="${img(`brand/toss-logo-base${dark ? "" : "-light"}.png`)}" alt=""><img src="${img("brand/toss-logo-shirt.png")}" alt=""></span>`;

const NEW = {
  custom: {
    id: "customise", bg: "linear-gradient(150deg,#334155 0%,#0f172a 100%)", dark: true, kick: "Made for your business",
    title: "Built just for your business.",
    text: "Need more? We take the Toss portal, add what your business needs and set it up as your own version.",
    art: `<div class="eq">
      <div class="tile">${ic("squares-four")}<div><b>The Toss portal</b><span>Everything you see in these cards</span></div></div>
      <span class="op">+</span>
      <div class="tile">${ic("wrench")}<div><b>Your needs</b><span class="chips2"><em>Your reports</em><em>Your way of billing</em><em>Your logo</em></span></div></div>
      <span class="op">=</span>
      <div class="tile own">${ic("seal-check")}<div><b>Your own portal</b><span>Built and set up only for you</span></div></div>
    </div>`,
  },
  auto: {
    id: "automatic", bg: "linear-gradient(150deg,#1f5eff 0%,#0b1430 100%)", dark: true, kick: "Everything automatic",
    title: "Pickup to doorstep, on autopilot.",
    text: "Pickups and deliveries are requested, given to the nearest driver and tracked by themselves.",
    art: `<div class="flow">${[
      ["basket", "Basket full or pickup booked"], ["navigation-arrow", "Nearest driver gets the job"], ["scales", "Weighed at the door, bill made"],
      ["washing-machine", "Washed, customer told it's ready"], ["moped", "Driven back home"], ["receipt", "Paid, invoice sent"],
    ].map(([i, t], k) => `<div class="st"><span class="n">${k + 1}</span>${ic(i)}<b>${t}</b></div>`).join("")}</div>`,
  },
  nobasket: {
    id: "no-basket", bg: "linear-gradient(150deg,#84cc16 0%,#3f6212 100%)", dark: true, kick: "No basket needed",
    title: "No basket? Run it all from the portal.",
    text: "Customers book a pickup online, or you book one for anyone who phones. Drivers, bills and delivery work the same.",
    art: `<div class="panel list">
      <p class="ph-h">${ic("calendar-check")} Booked pickups</p>
      ${[["As soon as possible", "Aarav · 2 bags", "Online"], ["Sat · 10:00", "Diya · 1 bag", "Online"], ["Today · 6:00 pm", "Meera · phoned you", "By you"]]
        .map(([a, b, c]) => `<p class="row"><span><b>${a}</b><br><small>${b}</small></span><em class="${c === "By you" ? "you" : ""}">${c}</em></p>`).join("")}
      <div class="btns2"><span class="pri">${ic("plus")} New pickup</span></div>
    </div>`,
  },
  rounds: {
    id: "hostel-rounds", bg: "linear-gradient(150deg,#d946ef 0%,#86198f 100%)", dark: true, kick: "Hostels & PGs · rounds",
    title: "One stop for every bag in the building.",
    text: "A driver comes every few days at a set time. Residents tap “I have clothes this time” before it.",
    art: `<div class="panel round">
      <p class="ph-h">${ic("buildings")} Sunrise PG · round</p>
      <p class="sub">Every 2 days · 7:00 pm · sign-ups close 6:00 pm</p>
      ${[["Room 12 · Aman", true], ["Room 14 · Priya", true], ["Room 21 · Kunal", false], ["Room 23 · Sara", true]]
        .map(([r, y]) => `<p class="row"><span>${r}</span><em class="${y ? "yes" : "no"}">${y ? "✓ I have clothes" : "Not this time"}</em></p>`).join("")}
      <p class="row tot"><span>3 bags · 1 driver · 1 stop</span><b>${ic("moped")}</b></p>
    </div>`,
  },
};

const CARDS = [
  {
    id: "basket", bg: "linear-gradient(150deg,#2a6bff 0%,#1645d6 100%)", dark: true, kick: "What we offer",
    title: "The basket that calls its own pickup.",
    text: "A small box under any laundry basket. It weighs the clothes and books the nearest driver when it's full.",
    art: `<div class="basket">
      <img src="${img("brand/basket/render-angle-white.webp")}" alt="">
      <div class="tag t1">${ic("scales")} 5.8 / 6.0 kg</div>
      <div class="tag t2">${ic("truck")} Pickup booked</div>
      <div class="tag t3">${ic("palette")} 7 colours</div>
    </div>`,
  },
  {
    id: "portal", bg: "#0b1430", dark: true, kick: "The manager portal",
    title: "Your whole laundry on one screen.",
    text: "On your phone or laptop, in English or Hindi. Need more? We build your own version.",
    art: `<div class="chips">${[
      ["broadcast", "Live board"], ["navigation-arrow", "Auto-assigned pickups"], ["scales", "Weigh at pickup"], ["currency-inr", "Payments"],
      ["users-three", "Customers"], ["steering-wheel", "Driver pay"], ["drop", "Stock alerts"], ["chart-line-up", "Profit per order"],
      ["storefront", "Branches"], ["sparkle", "Toss AI"],
    ].map(([i, t]) => `<span>${ic(i)}${t}</span>`).join("")}</div>`,
  },
  {
    id: "toss-ai", bg: "linear-gradient(150deg,#6b5cf0 0%,#4338ca 100%)", dark: true, kick: "Toss AI",
    title: "A morning briefing that acts.",
    text: "Forecasts busy days, wins back quiet customers and chases unpaid bills.",
    art: `<div class="panel ai">
      <p class="ph-h">${ic("sun-horizon")} Good morning, Fresh</p>
      <div class="bars">${[38, 52, 44, 60, 70, 96, 88].map((h, i) => `<span style="height:${h}%" class="${i === 5 ? "hot" : ""}"></span>`).join("")}</div>
      <p class="line">${ic("trend-up")} Saturday runs hot (+28%): add one driver</p>
      <p class="line">${ic("heart")} Win back 4 quiet customers: 10% offer sent</p>
    </div>`,
  },
  {
    id: "toss-control", bg: "linear-gradient(150deg,#0ea5e9 0%,#0369a1 100%)", dark: true, kick: "Toss Control · for customers",
    title: "Laundry, right inside Telegram.",
    text: "Customers check their basket, book a pickup and pay. No app to install.",
    art: `<div class="chat">
      <p class="me">How full is it?</p>
      <div class="bot"><b>🧺 3.4 kg</b> of 5.0 kg<div class="fill"><span style="width:68%"></span></div>Toss requests a pickup by itself at 5.0 kg.</div>
      <div class="btns"><span>🚚 Request pickup</span><span>📋 My pickups</span></div>
    </div>`,
  },
  {
    id: "toss-handy", bg: "linear-gradient(150deg,#ee7d46 0%,#c2531f 100%)", dark: true, kick: "Toss Handy · for drivers",
    title: "Jobs that come to the driver.",
    text: "Pickups and deliveries arrive in Telegram with a map. Weigh the load, hand back with a code.",
    art: `<div class="panel job">
      <div class="map"><svg viewBox="0 0 300 90" preserveAspectRatio="none"><path d="M10 75 C 70 70, 80 20, 150 35 S 240 70, 290 15" fill="none" stroke="#1f5eff" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="10" cy="75" r="7" fill="#0b1430"/><circle cx="290" cy="15" r="8" fill="#e2703a"/></svg></div>
      <p class="ph-h">${ic("moped")} New pickup · 1.4 km</p>
      <p class="sub">C-12, Saket · basket at 5.2 kg</p>
      <div class="btns2"><span class="pri">Picked up</span><span>Weight: 5.6 kg</span></div>
    </div>`,
  },
  {
    id: "accounts", bg: "linear-gradient(150deg,#14b8a6 0%,#0f766e 100%)", dark: true, kick: "Hotels, hostels & PGs · billing",
    title: "One bill a month, not a hundred.",
    text: "Your own rate per kg, a monthly bill with an Excel sheet, sent on WhatsApp.",
    art: `<div class="panel bill">
      <p class="ph-h">${ic("buildings")} Hotel Aster · November</p>
      ${[["Bedsheets", "142 kg"], ["Towels", "88 kg"], ["Uniforms", "36 kg"]].map(([a, b]) => `<p class="row"><span>${a}</span><b>${b}</b></p>`).join("")}
      <p class="row tot"><span>Total · 266 kg</span><b>₹10,640</b></p>
      <div class="btns2"><span>${ic("microsoft-excel-logo")} Excel</span><span class="pri">${ic("whatsapp-logo")} Send on WhatsApp</span></div>
    </div>`,
  },
  {
    id: "payments", bg: "linear-gradient(150deg,#22a35a 0%,#166534 100%)", dark: true, kick: "UPI & cash payments",
    title: "Paid by UPI. Confirmed in a tap.",
    text: "Customers pay to your UPI ID or in cash. Every rupee shows up on your board.",
    art: `<div class="panel pay">
      <div class="qr">${Array.from({ length: 81 }, (_, i) => `<span class="${[0, 1, 2, 9, 11, 18, 19, 20, 6, 7, 8, 15, 17, 24, 25, 26, 54, 55, 56, 63, 65, 72, 73, 74].includes(i) || (i * 7) % 5 < 2 ? "on" : ""}"></span>`).join("")}</div>
      <div><p class="ph-h">₹290</p><p class="sub">Order #104 · 5.8 kg</p><p class="sub">Paid by UPI · ref 4021…</p><span class="ok">${ic("check-circle")} Confirm payment</span></div>
    </div>`,
  },
  {
    id: "invoices", bg: "#f1eee8", dark: false, kick: "Automatic invoices",
    title: "The bill writes itself.",
    text: "Numbered PDF invoices, emailed and sent on Telegram after every order.",
    art: `<div class="paper">
      <div class="ptop"><b>INVOICE</b><span>TOSS-2026-000124</span></div>
      ${[["Wash & fold · 5.8 kg", "₹290"], ["Pickup & delivery", "₹0"]].map(([a, b]) => `<p class="row"><span>${a}</span><b>${b}</b></p>`).join("")}
      <p class="row tot"><span>Total</span><b>₹290</b></p>
      <div class="stamp">PAID</div>
      <div class="sent"><span>${ic("envelope-simple")} Emailed</span><span>${ic("telegram-logo")} Sent on Telegram</span></div>
    </div>`,
  },
  {
    id: "delivery", bg: "linear-gradient(150deg,#f59e0b 0%,#b45309 100%)", dark: true, kick: "Delivery back home",
    title: "How the clothes come back.",
    text: "The nearest driver brings them home and hands them over with a 4-digit code. Or the customer collects from the store.",
    art: `<div class="panel del">
      ${[["bell-ringing", "“Your laundry is ready” sent", "d"], ["storefront", "Driver collects it from the store", "d"], ["moped", "On the way to you", "d now"], ["key", "Handed over with the code", ""]]
        .map(([i, t, c]) => `<p class="tl ${c}"><span class="dot">${ic(i)}</span><span>${t}</span></p>`).join("")}
      <div class="code">${[4, 8, 2, 1].map((n) => `<span>${n}</span>`).join("")}</div>
    </div>`,
  },
  {
    id: "photo-proof", bg: "linear-gradient(150deg,#f43f5e 0%,#be123c 100%)", dark: true, kick: "Photo proof & ratings",
    title: "Proof at pickup. Stars at the end.",
    text: "Drivers photograph every load, and customers rate every order.",
    art: `<div class="photo">
      <div class="frame"><img src="${img("brand/basket/render-angle-teal.webp")}" alt=""><span class="cap">${ic("camera")} Pickup photo · 09:42</span></div>
      <div class="rate"><span class="stars">★★★★★</span><b>“Folded perfectly!”</b><span class="sub">Riya · order #104</span></div>
    </div>`,
  },
];

const ORDER = ["basket", "portal", "customise", "automatic", "no-basket", "hostel-rounds", "accounts", "toss-control", "toss-handy", "delivery", "payments", "invoices", "toss-ai", "photo-proof"];
CARDS.push(NEW.custom, NEW.auto, NEW.nobasket, NEW.rounds);
CARDS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/duotone/style.css">
<style>
  * { box-sizing:border-box; margin:0; }
  body { background:#fff; font-family:Outfit, sans-serif; padding:20px; display:flex; flex-wrap:wrap; gap:20px; width:1300px; }
  .card { width:600px; height:600px; border-radius:28px; overflow:hidden; position:relative; padding:34px 36px 34px; display:flex; flex-direction:column; color:#fff; isolation:isolate; }
  .card.light { color:#0b1430; }
  /* texture: a soft light in the corner and a faint dot grid */
  .card::before { content:""; position:absolute; inset:0; z-index:-1; background:radial-gradient(circle at 85% 0%, rgb(255 255 255 / .22), transparent 45%), radial-gradient(rgb(255 255 255 / .09) 1.2px, transparent 1.3px) 0 0/18px 18px; }
  .card.light::before { background:radial-gradient(circle at 85% 0%, rgb(31 94 255 / .12), transparent 45%), radial-gradient(rgb(11 20 48 / .07) 1.2px, transparent 1.3px) 0 0/18px 18px; }
  .num { position:absolute; right:-10px; bottom:-48px; font-size:230px; font-weight:900; letter-spacing:-.06em; opacity:.07; z-index:-1; line-height:1; }
  .top { display:flex; justify-content:space-between; align-items:center; }
  .kick { font-family:'JetBrains Mono', monospace; font-weight:700; font-size:12px; letter-spacing:.16em; text-transform:uppercase; opacity:.85; }
  .badge { background:#fff; border-radius:12px; padding:6px 10px; box-shadow:0 8px 20px -8px rgb(0 0 0 / .35); }
  .card.light .badge { box-shadow:0 0 0 1px rgb(11 20 48 / .08), 0 8px 20px -10px rgb(11 20 48 / .25); }
  .logo { position:relative; display:block; height:38px; aspect-ratio:588/335; }
  .logo img { position:absolute; inset:0; height:100%; }
  .art { flex:1; display:flex; align-items:center; justify-content:center; min-height:0; }
  h2 { font-size:38px; font-weight:900; letter-spacing:-.025em; line-height:1.02; max-width:500px; }
  .text { margin-top:10px; font-size:17px; line-height:1.45; opacity:.88; max-width:490px; font-weight:400; }
  .foot { margin-top:16px; display:flex; justify-content:space-between; font-size:13px; font-weight:600; opacity:.8; }
  i[class*="ph-"] { font-size:1.15em; vertical-align:-.15em; }
  /* shared white panel */
  .panel { width:400px; background:#fff; color:#0b1430; border-radius:18px; padding:18px 20px; box-shadow:0 24px 50px -18px rgb(0 0 0 / .45); transform:rotate(-2deg); }
  .ph-h { font-weight:700; font-size:17px; display:flex; align-items:center; gap:8px; }
  .ph-h i { color:#1f5eff; }
  .sub { font-size:13px; color:#5b6686; margin-top:3px; }
  .row { display:flex; justify-content:space-between; font-size:14px; padding:7px 0; border-bottom:1px dashed rgb(11 20 48 / .12); color:#3a4566; }
  .row b { color:#0b1430; }
  .row.tot { border:0; font-size:15px; color:#0b1430; font-weight:600; }
  .btns2 { display:flex; gap:8px; margin-top:12px; }
  .btns2 span { flex:1; text-align:center; font-size:13px; font-weight:600; padding:9px 8px; border-radius:999px; border:1px solid rgb(11 20 48 / .15); }
  .btns2 .pri { background:#1f5eff; color:#fff; border-color:#1f5eff; }
  /* basket */
  .basket { position:relative; width:100%; height:100%; }
  .basket img { position:absolute; left:50%; top:52%; width:330px; transform:translate(-50%,-50%); filter:drop-shadow(0 26px 28px rgb(0 0 0 / .35)); }
  .tag { position:absolute; background:#fff; color:#0b1430; font-weight:600; font-size:14px; padding:8px 14px; border-radius:999px; box-shadow:0 10px 24px -8px rgb(0 0 0 / .4); display:flex; gap:6px; align-items:center; }
  .tag i { color:#1f5eff; }
  .t1 { left:8px; top:22%; } .t2 { right:0; top:12%; background:#0b1430; color:#fff; } .t2 i { color:#7ea2ff; } .t3 { right:24px; bottom:8%; }
  /* portal */
  .chips { display:flex; flex-wrap:wrap; gap:12px; align-content:center; }
  .chips span { display:flex; align-items:center; gap:8px; padding:13px 19px; border-radius:999px; background:rgb(255 255 255 / .08); border:1px solid rgb(255 255 255 / .16); font-size:17.5px; font-weight:500; }
  .chips span:nth-child(3n+1) { background:#1f5eff; border-color:#1f5eff; }
  .chips i { color:#9db7ff; } .chips span:nth-child(3n+1) i { color:#fff; }
  /* ai */
  .bars { display:flex; align-items:flex-end; gap:8px; height:84px; margin:14px 0 10px; }
  .bars span { flex:1; background:#dfe3ff; border-radius:6px 6px 2px 2px; } .bars .hot { background:#4338ca; }
  .line { font-size:13.5px; padding:8px 10px; background:#f3f2ff; border-radius:10px; margin-top:6px; color:#2b2f6b; display:flex; gap:6px; align-items:center; }
  .line i { color:#4338ca; }
  /* chat */
  .chat { width:400px; display:flex; flex-direction:column; gap:10px; transform:rotate(-2deg); }
  .chat .me { align-self:flex-end; background:#e1f4ff; color:#0b1430; padding:10px 14px; border-radius:16px 16px 4px 16px; font-size:15px; box-shadow:0 10px 24px -10px rgb(0 0 0 / .4); }
  .chat .bot { align-self:flex-start; width:330px; background:#fff; color:#0b1430; padding:14px 16px; border-radius:16px 16px 16px 4px; font-size:14px; line-height:1.45; box-shadow:0 18px 34px -12px rgb(0 0 0 / .45); }
  .fill { height:10px; background:#e5e9f2; border-radius:99px; margin:8px 0; overflow:hidden; } .fill span { display:block; height:100%; background:linear-gradient(90deg,#0ea5e9,#1f5eff); }
  .chat .btns { display:flex; gap:8px; width:330px; } .chat .btns span { flex:1; text-align:center; background:rgb(255 255 255 / .2); border:1px solid rgb(255 255 255 / .35); padding:9px; border-radius:10px; font-size:13.5px; font-weight:600; }
  /* job */
  .map { height:90px; border-radius:12px; margin-bottom:12px; background:linear-gradient(0deg, rgb(11 20 48 / .04), rgb(11 20 48 / .04)), repeating-linear-gradient(90deg, transparent 0 38px, rgb(11 20 48 / .06) 38px 40px), repeating-linear-gradient(0deg, #eef1f6 0 28px, #e3e8f0 28px 30px); }
  .map svg { width:100%; height:100%; }
  /* pay */
  .pay { display:flex; gap:18px; align-items:center; }
  .qr { width:120px; height:120px; display:grid; grid-template-columns:repeat(9,1fr); gap:2px; padding:8px; border:1px solid rgb(11 20 48 / .12); border-radius:12px; flex-shrink:0; }
  .qr span.on { background:#0b1430; border-radius:2px; }
  .pay .ph-h { font-size:30px; font-weight:800; }
  .ok { display:inline-flex; gap:6px; align-items:center; margin-top:10px; background:#16a34a; color:#fff; font-weight:600; font-size:13.5px; padding:8px 14px; border-radius:999px; }
  /* invoice */
  .paper { width:360px; background:#fff; color:#0b1430; border-radius:6px; padding:22px 24px; box-shadow:0 26px 50px -18px rgb(11 20 48 / .35); transform:rotate(-3deg); position:relative; }
  .ptop { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:10px; } .ptop b { font-size:20px; letter-spacing:.06em; } .ptop span { font-family:'JetBrains Mono',monospace; font-size:11px; color:#5b6686; }
  .stamp { position:absolute; right:20px; bottom:14px; border:3px solid #16a34a; color:#16a34a; font-weight:900; font-size:22px; padding:2px 10px; border-radius:8px; transform:rotate(-14deg); opacity:.85; }
  .sent { display:flex; gap:8px; margin-top:12px; } .sent span { font-size:12.5px; font-weight:600; background:#eef3ff; color:#1f5eff; padding:6px 10px; border-radius:999px; }
  /* delivery */
  .steps { display:flex; gap:6px; margin:14px 0; } .steps span { flex:1; font-size:12px; text-align:center; padding:6px 0; border-radius:8px; background:#f1f3f7; color:#5b6686; font-weight:600; }
  .steps .d { background:#fef3c7; color:#92400e; } .steps .now { background:#b45309; color:#fff; }
  .code { display:flex; gap:10px; margin-top:8px; } .code span { flex:1; text-align:center; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:40px; padding:8px 0; border-radius:12px; background:#0b1430; color:#fff; }
  /* photo */
  .photo { position:relative; width:440px; height:100%; }
  .frame { position:absolute; left:10px; top:6%; width:270px; background:#fff; padding:10px 10px 36px; border-radius:6px; box-shadow:0 24px 44px -16px rgb(0 0 0 / .5); transform:rotate(-5deg); }
  .frame img { width:100%; height:180px; object-fit:contain; background:#eef1f6; border-radius:3px; }
  .cap { position:absolute; left:12px; bottom:10px; font-size:12.5px; color:#3a4566; font-weight:600; display:flex; gap:5px; align-items:center; }
  .rate { position:absolute; right:0; bottom:8%; width:230px; background:#fff; color:#0b1430; padding:14px 16px; border-radius:16px; box-shadow:0 20px 40px -14px rgb(0 0 0 / .5); transform:rotate(3deg); display:flex; flex-direction:column; gap:3px; }
  .stars { color:#f59e0b; font-size:24px; letter-spacing:2px; }
  /* automatic */
  .flow { width:100%; display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .st { display:flex; align-items:center; gap:10px; background:rgb(255 255 255 / .1); border:1px solid rgb(255 255 255 / .18); border-radius:14px; padding:12px 14px; font-size:14.5px; }
  .st b { font-weight:600; line-height:1.25; }
  .st i { font-size:22px; color:#9db7ff; flex-shrink:0; }
  .st .n { width:24px; height:24px; border-radius:50%; background:#fff; color:#1f5eff; font-weight:800; font-size:13px; display:grid; place-items:center; flex-shrink:0; }
  /* bookings + rounds */
  .list .row, .round .row { align-items:center; }
  .list small { color:#5b6686; font-size:12.5px; }
  .list em, .round em { font-style:normal; font-size:12px; font-weight:600; padding:4px 10px; border-radius:999px; background:#ecfccb; color:#3f6212; }
  .list em.you { background:#eef3ff; color:#1f5eff; }
  .round em.yes { background:#fae8ff; color:#86198f; } .round em.no { background:#f1f3f7; color:#5b6686; }
  .round .ph-h i { color:#a21caf; } .round .tot b i { color:#a21caf; font-size:22px; }
  /* delivery timeline */
  .tl { display:flex; align-items:center; gap:10px; font-size:14px; color:#5b6686; padding:6px 0; }
  .tl .dot { width:32px; height:32px; border-radius:50%; display:grid; place-items:center; background:#f1f3f7; color:#5b6686; flex-shrink:0; font-size:18px; }
  .tl.d { color:#0b1430; } .tl.d .dot { background:#fef3c7; color:#b45309; }
  .tl.now span { font-weight:700; } .tl.now .dot { background:#b45309; color:#fff; }
  .del .code span { font-size:30px; padding:4px 0; }
  /* customise */
  .eq { width:440px; display:flex; flex-direction:column; align-items:stretch; gap:4px; }
  .tile { display:flex; gap:14px; align-items:center; background:#fff; color:#0b1430; border-radius:16px; padding:14px 18px; box-shadow:0 16px 30px -14px rgb(0 0 0 / .5); }
  .tile > i { font-size:30px; color:#1f5eff; flex-shrink:0; }
  .tile b { display:block; font-size:17px; } .tile span { font-size:13px; color:#5b6686; }
  .chips2 { display:flex; flex-wrap:wrap; gap:5px; margin-top:4px; } .chips2 em { font-style:normal; font-size:12px; font-weight:600; padding:3px 9px; border-radius:999px; background:#fff7ed; color:#9a3412; }
  .tile.own { background:#1f5eff; color:#fff; box-shadow:0 18px 36px -12px rgb(31 94 255 / .7); } .tile.own > i { color:#fff; } .tile.own span { color:#dbe5ff; }
  .op { align-self:center; font-size:24px; font-weight:800; line-height:1; opacity:.8; }
</style></head><body>
${CARDS.map((c, i) => `<div class="card ${c.dark ? "" : "light"}" id="${c.id}" style="background:${c.bg}">
  <span class="num">${String(i + 1).padStart(2, "0")}</span>
  <div class="top"><span class="kick">${String(i + 1).padStart(2, "0")} — ${c.kick}</span><span class="badge">${logo(false)}</span></div>
  <div class="art">${c.art}</div>
  <h2>${c.title}</h2>
  <p class="text">${c.text}</p>
  <div class="foot"><span>tosslaundry.online</span><span>Toss Smart Laundry</span></div>
</div>`).join("\n")}
</body></html>`;

const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files"] });
const p = await b.newPage();
await p.setViewport({ width: 1340, height: 900, deviceScaleFactor: 2 });
const file = `${tmp}/email-cards.tmp.html`;
writeFileSync(file, html);
await p.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
await p.evaluate(() => document.fonts.ready);
for (const [i, c] of CARDS.entries()) {
  const el = await p.$(`#${c.id}`);
  await el.screenshot({ path: `${out}/${String(i + 1).padStart(2, "0")}-${c.id}.png`, omitBackground: true });
}
await p.setViewport({ width: 1340, height: 900, deviceScaleFactor: 1 });
await p.screenshot({ path: `${tmp}/email-cards-preview.png`, fullPage: true });
await b.close();
console.log("wrote", CARDS.length, "cards to", out);
