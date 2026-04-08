import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampaignLinks — Manage Your Marketing Links",
  description: "A dashboard to organize, track, and share your marketing campaign links.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-950 antialiased font-sans">{children}</body>
    </html>
  );
}
