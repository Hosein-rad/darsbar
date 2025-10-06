"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const [national_id, setNational_id] = useState<string | undefined>();
  const [personal_id, setPersonal_id] = useState<string | undefined>();
  const router = useRouter()

  function checkEntry() {
    const badEntry: string[] = [];

    if (national_id !== undefined && national_id.length != 10) {
      badEntry.push(`کدملی: ${national_id} (10 رقمی)`);
    } else if (national_id === undefined) badEntry.push("کد ملی خالی است");

    if (personal_id !== undefined && personal_id.length != 8) {
      badEntry.push(`شماره‌تلفن: ${personal_id} (8 رقمی)`);
    } else if (personal_id === undefined) badEntry.push("شماره تلفن خالی است");

    return badEntry;
  }

  async function checkLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const badEntry: string[] = checkEntry();
    if (badEntry.length > 0) {
      alert(
        `ورودی های زیر درست نیستند...\n ${badEntry.map((item) => `\n${item}`)}`
      );
    } else {
      fetch("/api/teachers/login", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({ national_id, personal_id }),
      })
        .then((data) => data.json())
        .then((user) => {
          if (user.success) {
            router.push("/student/dashboard");
          } else {
            alert(
              "دانش آموزی با این اطلاعات یافت نشد.\n اگر ثبت نام نکرده اید، اقدام کنید. "
            );
          }
        });
    }
  }

  return (
    <div className="h-screen">
      <Link
        className="p-2 pb-4 px-8 bg-red-200 text-black rounded-full"
        href={"./"}
      >
        بازگشت
      </Link>
      <form
        onSubmit={(e) => checkLogin(e)}
        action=""
        className="h-4/5 flex flex-col my-auto justify-center items-center"
      >
        <h1 className="pb-10 text-3xl text-center">
          معلم عزیز
          <br /> خوش آمدید.
        </h1>
        <label
          className="w-[60dvw] pt-5 pb-1 text-[18px] text-right"
          htmlFor="national_id"
        >
          کد ملی: <b className="text-[14px]">(10 رقم)</b>
        </label>
        <input
          className="w-[50%] p-1 border-1 border-gray-400 rounded-[10px]"
          type="number"
          name="national_id"
          placeholder=" مثال: 4261234567"
          defaultValue={national_id}
          onChange={(e) => setNational_id(e.target.value)}
        />
        <label
          className="w-[60dvw] pt-5 pb-1 text-[18px] text-right"
          htmlFor="national_id"
        >
          کد پرسنلی: <b className="text-[14px]">(8 رقم)</b>
        </label>
        <input
          className="w-[50%] p-1 border-1 border-gray-400 rounded-[10px]"
          type="number"
          name="personal_id"
          placeholder=" مثال: 4291234567"
          defaultValue={personal_id}
          onChange={(e) => setPersonal_id(e.target.value)}
        />
        <button
          className="mt-10 pb-2 px-8 bg-gray-800 text-white rounded-full"
          type="submit"
        >
          ورود
        </button>
        <hr className="w-4/5 h-0.5 mt-7 text-gray-300" />
      </form>
      <h2 className="mt-[-60px] text-3xl text-center text-red-800">
        ‌ثبت نام نکرده‌اید؟؟
      </h2>
      {/* <div className="w-full flex items-center justify-center">
        <Link
          href={"/teacher/signup"}
          className="mt-10 pb-2 px-8 bg-gray-800 text-white rounded-full"
          aria-disabled
        >
          ثبت نام
        </Link> */}
      {/* </div> */}
      <h3 className="w-dvw bg-red-200 text-center my-3 py-2">
        ثبت نام معلمان تا اطلاع ثانوی غیرفعال می‌باشد.
      </h3>
    </div>
  );
}
