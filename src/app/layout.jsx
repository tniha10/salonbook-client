import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import ToastProvider from "@/components/ToastProvider";

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

export const metadata = {
  title: "BeautyNest | Salon Appointment Booking",
  description: "Explore salon services, request appointments and pay securely online at BeautyNest.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        <ToastProvider>
          <Navbar />
          <main className="site-main">{children}</main>
          <Footer />
          <ScrollReveal />
        </ToastProvider>
      </body>
    </html>
  );
}
