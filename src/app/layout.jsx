import "./globals.css";

export const metadata = {
  title: "Student Attendance Matrix",
  description: "Individual student attendance standing, session matrix, and what-if planner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#111111] antialiased">
        {children}
      </body>
    </html>
  );
}

