import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Christmas Night | Scout Stand-Up', description: 'شاركنا فكرتك قبل ليلة الكريسماس - 31 ديسمبر 2026' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ar" dir="rtl"><body>{children}</body></html>; }
