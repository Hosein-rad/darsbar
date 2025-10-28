import type { Metadata } from "next";
import { Katibeh } from "next/font/google";
import "./globals.css";
import Image from "next/image";
import logo from "@/app/favicon.ico";
import Link from "next/link";

const katibeh = Katibeh({
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "درس‌بار",
  description: "درسبار درس بار darsbar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="rtl">
      <body className={katibeh.className}>
        <header className="fixed top-0 h-10 w-screen bg-blue-600 flex justify-between z-50">
          <div className="mr-2 flex items-center justify-center gap-3">
            <Link href={"/student/profile"}>
              <Image
                src={"https://files.darsbar.ir/acc-icon.png"}
                alt="account icon"
                width={24}
                height={24}
                priority={true}
                className="size-6 bg-blue-600 rounded-full"
              />
            </Link>
            <Image
              src={"https://files.darsbar.ir/moon.png"}
              alt="account icon"
              width={24}
              height={24}
              priority={true}
              className="size-6 bg-blue-600 rounded-full"
            />
          </div>
          <Link
            href="/student/dashboard"
            className="flex items-center justify-center"
          >
            <Image
              src={logo}
              alt="account icon"
              width={24}
              height={24}
              priority={true}
              className="ml-2 m-auto size-6 bg-blue-600 rounded-full"
            />
          </Link>
        </header>
        <main className="mt-10">{children}</main>
        <footer className="absolute bottom-20 w-screen h-10 bg-black text-white z-50">
          Created by:{" "}
          <a className="mr-2" href="https://hosein.dev" target="_blank">
            Hosein.dev
          </a>
        </footer>
      </body>
    </html>
  );
}
