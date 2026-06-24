import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "0G Market",
  description:
    "A points-based prediction market with your own AI companion, built on 0G",
  openGraph: {
    title: "0G Market",
    description:
      "A points-based prediction market with your own AI companion, built on 0G",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "0G Market",
    description:
      "Predict the market, climb the leaderboard, no real money — just skill",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${sora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
