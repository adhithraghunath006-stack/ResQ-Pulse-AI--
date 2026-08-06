import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "RESQ-PULSE // AI Command Center",
  description: "Real-time AI Incident Telemetry Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}