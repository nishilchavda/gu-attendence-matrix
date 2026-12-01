import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: "Student Attendance Matrix",
  description: "Individual student attendance standing, session matrix, and what-if planner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
