import type { Metadata, Viewport } from "next";
import ThemeInitializer from "@/components/theme-initializer";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const editorialSerif = Cormorant_Garamond({
  variable: "--font-editorial-serif",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Classified.",
    template: "%s | Classified.",
  },
  description: "Classified. — find, list, and connect with confidence.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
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
      className={`${geistSans.variable} ${geistMono.variable} ${editorialSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=Number(localStorage.getItem('classified_top_bar_hidden_until'));if(t>Date.now())document.documentElement.dataset.topBar='hidden';}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-dvh overflow-x-hidden antialiased" suppressHydrationWarning>
        <ThemeInitializer />
        <div suppressHydrationWarning className="flex min-h-dvh min-w-0 flex-col bg-white text-zinc-900 transition-colors duration-500 ease-out motion-reduce:transition-none dark:bg-black dark:text-zinc-100">
          <div suppressHydrationWarning className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
        </div>
      </body>
    </html>
  );
}
