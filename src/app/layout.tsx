import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Library, BookOpen, Settings } from "lucide-react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Teazio OS",
  description: "Teacher's Desk",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-zinc-50 text-zinc-900 antialiased selection:bg-zinc-200 min-h-screen flex">
        {/* Sidebar */}
        <aside className="w-64 fixed top-0 left-0 h-screen border-r border-zinc-200 bg-zinc-50/50 flex flex-col">
          <div className="h-14 flex items-center px-6 border-b border-transparent">
            <span className="font-semibold text-lg tracking-tight">Teazio OS</span>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2 rounded-xl bg-zinc-200/50 text-zinc-900 transition-all duration-200"
            >
              <Library className="w-4 h-4" />
              <span className="text-sm font-medium">Teacher's Desk</span>
            </Link>
            <Link
              href="#"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-200"
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-sm font-medium">Playbooks</span>
            </Link>
          </nav>
          <div className="p-3">
            <Link
              href="#"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-all duration-200"
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm font-medium">Settings</span>
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ml-64 flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
