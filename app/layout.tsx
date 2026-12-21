import type { Metadata } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import "./globals.css";

// Both fonts are downloaded at build time and served from this site.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Licence to Quiz",
  description: "Five questions. No second chances. An unofficial fan quiz on the James Bond films.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${jost.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="room" aria-hidden="true">
          <div className="smoke smoke-a" />
          <div className="smoke smoke-b" />
          <div className="smoke smoke-c" />
        </div>
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
