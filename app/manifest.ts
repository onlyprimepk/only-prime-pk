import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ONLY PRIME PK — Private Digital Vault",
    short_name: "ONLY PRIME PK",
    description:
      "Premium dark Liquid Glass cloud vault powered by Next.js and Supabase.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#030616",
    theme_color: "#3b82f6",
    icons: [
      {
        src: "/images/hero-vault.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}
