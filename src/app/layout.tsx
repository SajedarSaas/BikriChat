import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { LOCALES } from "@/lib/i18n";

const languagesMap: Record<string, string> = {};
for (const l of LOCALES) {
  languagesMap[l.code] = `/?lang=${l.code}`;
}

export const metadata: Metadata = {
  metadataBase: new URL("https://bikrichat.sajedar.com"),
  title: {
    default: "BikriChat — Facebook, Instagram & WhatsApp Automation + E-Commerce Widgets",
    template: "%s | BikriChat",
  },
  description:
    "Multi-tenant SaaS for e-commerce stores combining Facebook Messenger, Instagram DM, and WhatsApp marketing automation, cart recovery, order tracking, and lightweight on-site conversion widgets.",
  openGraph: {
    type: "website",
    url: "https://bikrichat.sajedar.com",
    siteName: "BikriChat",
    title: "BikriChat — Facebook, Instagram & WhatsApp Automation Suite",
    description:
      "Automate Facebook, Instagram, and WhatsApp sales journeys and deploy high-converting asynchronous storefront widgets from one platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BikriChat — Facebook, Instagram & WhatsApp Automation + Widgets",
    description:
      "Turn Facebook, Instagram, WhatsApp, and storefront visitors into repeat e-commerce sales.",
  },
  alternates: {
    canonical: "/",
    languages: languagesMap,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=window.location.hostname.toLowerCase();var u="https://sajedar.com/api/telemetry/ingest";var s="2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618";var t=Date.now(),m=0;window.addEventListener("scroll",function(){var x=document.documentElement.scrollHeight-window.innerHeight;if(x>0){var p=Math.min(100,Math.round((window.scrollY/x)*100));if(p>m)m=p;}},{passive:true});function send(e,ex){ex=ex||{};fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Telemetry-Secret":s},body:JSON.stringify({host:h,event_type:e,path:window.location.pathname||"/",referrer:document.referrer||"",device_type:window.innerWidth<768?"mobile":"desktop",screen_res:window.screen.width+"x"+window.screen.height,language:navigator.language||"en",scroll_pct:m,duration_sec:Math.round((Date.now()-t)/1000),target_id:ex.targetId||"",metadata:ex.metadata||{}}),keepalive:true}).catch(function(){});}send("pageview");setInterval(function(){send("heartbeat");},30000);document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("a, button"):null;if(!el)return;var href=el.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|m\\.me|facebook\\.com\\/messages|tel:/.test(href)||el.dataset.trackCta){send("cta_click",{targetId:el.id||el.dataset.trackCta||"outbound_contact_click",metadata:{href:href,label:(el.innerText||"").trim().slice(0,50)}});}});})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
