import "./globals.css";
import { Inter } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "DXSO Security Platform",
  description: "Enterprise Vulnerability Management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} bg-dxsodark text-white min-h-screen flex flex-col antialiased`}>
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto w-full">
            <div className="container mx-auto max-w-7xl px-4 py-8">
               {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
