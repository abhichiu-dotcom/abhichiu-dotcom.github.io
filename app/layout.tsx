import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name}, developer`,
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: "/", siteName: site.name,
    title: `${site.name}, developer`, description: site.description,
    images: [{ url: "/social.png", width: 1200, height: 630, alt: `${site.name}: ${site.headline.join(" ")}` }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0c1211", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const person = {
    "@context": "https://schema.org", "@type": "Person",
    name: site.name, url: site.url, ...(site.email && { email: `mailto:${site.email}` }), jobTitle: site.role,
    sameAs: site.socials.map((s) => s.href),
  };
  return (
    <html lang="en">
      <body>
        {children}
        <noscript><style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
