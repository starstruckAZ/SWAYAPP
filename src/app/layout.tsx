
import type {Metadata} from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
// Removed ThemeToggle import, it will be added to specific page headers

const geistSans = GeistSans;
const geistMono = GeistMono;

export const metadata: Metadata = {
  title: 'Sway',
  description: 'Sway: Connect with your favorite artists, earn points, and get exclusive content.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`} suppressHydrationWarning={true}>
        {/* ThemeToggle could be part of a global header here if one existed */}
        {children}
        <Toaster />
      </body>
    </html>
  );
}
