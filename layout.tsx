import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ليلة الكريسماس | الكشافة",
  description: "شاركنا فكرتك أو موقفك لفقرة الستاند أب كوميدي في حفلة الكريسماس.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
