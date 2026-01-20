import { AuthProvider } from "./Providers";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata = {
  title: "ระบบจองล็อคถนนคนเดิน",
  description: "จองพื้นที่ขายของออนไลน์",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className="bg-gray-50 min-h-screen">
        <AuthProvider>
          <Navbar />
          <main className="container mx-auto p-4">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}