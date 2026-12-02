// Theme settings shared by the server (layout.tsx inlines themeInitScript) and the browser (theme-toggle.tsx).
// Kept out of the "use client" toggle: values exported from a client module reach the server only as a stub, so
// the inlined script was a stub that threw a syntax error and never ran.
export const THEME_KEY = "toss-theme";

// The choice lives in a cookie on the parent domain (".tosslaundry.online"), so the website and the app
// (app.tosslaundry.online, a separate origin with its own localStorage) open in the same theme. localStorage is
// kept as a fallback for other hosts and to carry over choices saved before the cookie existed.
export const COOKIE_DOMAIN = "tosslaundry.online";
export const cookieAttrs = `path=/; max-age=31536000; SameSite=Lax`;

// Runs first thing in <body>, before paint, so the saved theme never flashes the other one. Light is the default.
export const themeInitScript = `try{var h=location.hostname,d=h==="${COOKIE_DOMAIN}"||h.endsWith(".${COOKIE_DOMAIN}")?"; domain=.${COOKIE_DOMAIN}":"",m=document.cookie.match(/(?:^|; )${THEME_KEY}=(dark|light)/),c=m&&m[1],l=localStorage.getItem("${THEME_KEY}"),t=c||l||"light";if(!c&&l)document.cookie="${THEME_KEY}="+l+"; ${cookieAttrs}"+d;document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;
