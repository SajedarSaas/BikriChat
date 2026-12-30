import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://bikrichat.sajedar.com"),
  title: {
    default: "BikriChat Nepal — Self-Serve Facebook, Instagram & WhatsApp Automation",
    template: "%s | BikriChat Nepal",
  },
  description:
    "Self-serve automation for Nepali online shops: Facebook PP comment auto-reply, Instagram DM flows, WhatsApp order tracking, and on-site conversion widgets with NPR pricing.",
  keywords: [
    "BikriChat Nepal",
    "Facebook PP comment auto-reply",
    "ManyChat alternative Nepal",
    "Instagram DM automation Nepal",
    "WhatsApp automation Nepal",
    "Nepali e-commerce chatbot",
    "Romanized Nepali auto-reply",
    "cart recovery WhatsApp",
    "order tracking WhatsApp",
    "Sajedar",
  ],
  authors: [{ name: "BikriChat Nepal", url: "https://bikrichat.sajedar.com" }],
  creator: "BikriChat Nepal",
  publisher: "Sajedar.com",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "BikriChat Nepal",
    title: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation",
    description:
      "Affordable plug-and-play Facebook, Instagram, and WhatsApp sales automation built for Nepali small businesses and e-commerce stores.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation",
    description:
      "Turn Facebook, Instagram, WhatsApp, and storefront visitors into repeat sales in Nepal.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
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
            __html: `(function(){var h=window.location.hostname.toLowerCase();var u="https://seo.153.76.249.224.sslip.io/api/telemetry/ingest";var s="2c907d5bbed18cbc3349f71de77807ae33f88a56bf83037baa74498fee8c6618";var t=Date.now(),m=0;window.addEventListener("scroll",function(){var x=document.documentElement.scrollHeight-window.innerHeight;if(x>0){var p=Math.min(100,Math.round((window.scrollY/x)*100));if(p>m)m=p;}},{passive:true});function send(e,ex){ex=ex||{};fetch(u,{method:"POST",headers:{"Content-Type":"application/json","X-Telemetry-Secret":s},body:JSON.stringify({host:h,event_type:e,path:window.location.pathname||"/",referrer:document.referrer||"",device_type:window.innerWidth<768?"mobile":"desktop",screen_res:window.screen.width+"x"+window.screen.height,language:navigator.language||"en",scroll_pct:m,duration_sec:Math.round((Date.now()-t)/1000),target_id:ex.targetId||"",metadata:ex.metadata||{}}),keepalive:true}).catch(function(){});}send("pageview");setInterval(function(){send("heartbeat");},30000);document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("a, button"):null;if(!el)return;var href=el.getAttribute("href")||"";if(/wa\\.me|api\\.whatsapp\\.com|m\\.me|facebook\\.com\\/messages|tel:/.test(href)||el.dataset.trackCta){send("cta_click",{targetId:el.id||el.dataset.trackCta||"outbound_contact_click",metadata:{href:href,label:(el.innerText||"").trim().slice(0,50)}});}});})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
