import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation",
    short_name: "BikriChat",
    description:
      "Self-serve automation for Nepali online shops: Facebook PP comment auto-reply, Instagram DM flows, WhatsApp order tracking, and on-site conversion widgets with NPR pricing.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#059669",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
