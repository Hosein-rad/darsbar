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
  title: "درس‌بار | پلتفرم آموزش آنلاین",
  description:
    "درسبار پلتفرمی برای یادگیری آنلاین در ایران است. درس‌ها و آموزش‌های متنوع برای دانش‌آموزان راهنمایی متوسطه اول. Darsbar - Persian online learning platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body
        className={`${katibeh.className} flex flex-col justify-between min-h-screen bg-blue-200`}
      >
        <header className="fixed my-auto top-0 h-14 w-full bg-linear-to-b from-black to-purple-800/60 flex justify-between items-center z-50">
          <div className="mr-2 flex items-center justify-center gap-3">
            <Link href={"/student/profile"}>
              <Image
                src={"https://files.darsbar.ir/acc-icon.png"}
                alt="account icon"
                width={30}
                height={30}
                priority={true}
                className="size-7 bg-blue-500 rounded-full"
              />
            </Link>
            {/* DARKMODE ICON */}
            {/* <Image
              src={"https://files.darsbar.ir/moon.png"}
              alt="account icon"
              width={24}
              height={24}
              priority={true}
              className="size-6 bg-blue-600 rounded-full"
            /> */}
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
              className="ml-2 m-auto size-7 bg-blue-600 rounded-full"
            />
          </Link>
        </header>

        <main className="pt-14 min-h-fit">{children}</main>
        <footer className="h-10 w-full bg-black text-white text-right p-1">
          <a className="mr-2" href="https://hosein.dev" target="_blank">
            Created by: Hosein.dev
          </a>
        </footer>
      </body>
    </html>
  );
}
