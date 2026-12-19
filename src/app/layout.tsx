import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Silkscreen } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PAGER | Survei Riset Pasar & Asisten Belanja Pintar",
  description:
    "Survei riset pasar PAGER (Price Aggregator berbasis Agen AI) untuk memahami kebiasaan membandingkan harga, kendali manusia, dan kesediaan berlangganan.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${silkscreen.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
