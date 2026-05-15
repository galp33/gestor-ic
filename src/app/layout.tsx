import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "GestorIC",
  description: "Plataforma de gestión de proyectos para consultoría de ingeniería civil",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider afterSignOutUrl="/sign-in">
      <html lang="es" className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full bg-[#F8FAFC] font-sans">{children}</body>
      </html>
    </ClerkProvider>
  );
}
