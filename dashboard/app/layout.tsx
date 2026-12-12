import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TabVault — Your saved tab sessions",
  description: "Sign in to manage your saved tab sessions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
