import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const supabase = await createClient();
  const { data: settings } = await supabase.from("settings").select("*").single();

  const title = settings?.school_name 
    ? `Pengumuman Kelulusan - ${settings.school_name}`
    : "Pengumuman Kelulusan";
  
  const description = settings?.school_name 
    ? `Portal Resmi Pengumuman Kelulusan Siswa ${settings.school_name}`
    : "Portal Resmi Pengumuman Kelulusan Siswa";

  return {
    title,
    description,
    icons: {
      icon: [
        {
          url: settings?.school_logo_url || "/next.svg",
          href: settings?.school_logo_url || "/next.svg",
        },
      ],
      apple: [
        {
          url: settings?.school_logo_url || "/next.svg",
          href: settings?.school_logo_url || "/next.svg",
        },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
