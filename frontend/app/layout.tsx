import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProTasks - Task Management Platform",
  description: "Professional task management platform for teams",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}