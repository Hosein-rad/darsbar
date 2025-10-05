"use client";

import Link from "next/link";
import { useState } from "react";

type teacher = {
  name: string | undefined;
  age: string | undefined;
  national_id: string | undefined;
  personal_id: string | undefined;
  phone_number: string | undefined;
};

export default function Signup() {
  const [userInfo, setUserInfo] = useState<teacher>({
    name: undefined,
    age: undefined,
    national_id: undefined,
    personal_id: undefined,
    phone_number: undefined,
  });

  // checks if entries are valid via client
  function checkEntry(userInfo: teacher) {
    const badEntry: string[] = [];

    if (userInfo.name !== undefined && userInfo.name.length < 5) {
      badEntry.push(`نام: ${userInfo.name}`);
    } else if (userInfo.name === undefined)
      badEntry.push(" نام و نام خانوادگی خالی است");

    if (
      userInfo.age !== undefined &&
      (Number(userInfo.age) < 18 || Number(userInfo.age) > 100)
    ) {
      badEntry.push(`سن: ${userInfo.age}`);
    } else if (userInfo.age === undefined) badEntry.push(" سن خالی است");

    if (
      userInfo.national_id !== undefined &&
      userInfo.national_id.length != 10
    ) {
      badEntry.push(`کدملی: ${userInfo.national_id}`);
    } else if (userInfo.national_id === undefined)
      badEntry.push("کد ملی خالی است");

    if (
      userInfo.personal_id !== undefined &&
      userInfo.personal_id.length != 8
    ) {
      badEntry.push(`کدپرسنلی: ${userInfo.personal_id}`);
    } else if (userInfo.personal_id === undefined)
      badEntry.push("کد پرسنلی خالی است");

    if (
      userInfo.phone_number !== undefined &&
      userInfo.phone_number.length != 11
    ) {
      badEntry.push(`شماره‌تلفن: ${userInfo.phone_number}`);
    } else if (userInfo.phone_number === undefined)
      badEntry.push("شماره تلفن خالی است");

    return badEntry;
  }

  async function postData(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const badEntry = checkEntry(userInfo);
    if (badEntry.length > 0) {
      alert(
        `لطفا ورودی های خود را درست وارد کنید...\n ${badEntry.map(
          (item) => `\n ${item}`
        )}`
      );
      badEntry.length = 0;
      return;
    } else {
      fetch("/api/teacher_signup", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(userInfo),
      })
        .then((data) => data.json())
        .then((user) =>
          user?.success
            ? alert("ثبت شد!")
            : alert("مشکلی پیش آمد! لطفا دوباره امتحان کنید")
        );
    }
  }

  return (
    <div className="h-dvh flex flex-col items-center justify-center">
      <h1 className="pb-10 text-3xl text-center">
        لطفا اطلاعات خود
        <br /> را وارد کنید
      </h1>
      <form
        action=""
        className="p-5 flex flex-col gap-3"
        onSubmit={(e) => postData(e)}
      >
        <div>
          <label htmlFor="name">نام و نام‌خانوادگی:</label>
          <input
            type="text"
            className="px-2 border-b-[1px] border-b-gray-400"
            name="name"
            id="name"
            onChange={(e) => {
              setUserInfo((c) => ({ ...c, name: e.target.value }));
            }}
          />
        </div>
        <div>
          <label htmlFor="age">سن:</label>
          <input
            type="number"
            className="px-2 w-10 text-center border-b-[1px] border-b-gray-400"
            name="age"
            id="age"
            onChange={(e) => {
              setUserInfo((c) => ({ ...c, age: e.target.value }));
            }}
          />
        </div>
        <div>
          <label htmlFor="national_id">کدملی:</label>
          <input
            type="number"
            className="px-2 w-24 text-center border-b-[1px] border-b-gray-400"
            name="national_id"
            id="national_id"
            onChange={(e) => {
              setUserInfo((c) => ({ ...c, national_id: e.target.value }));
            }}
          />
        </div>
        <div>
          <label htmlFor="personal_id">کدپرسنلی:</label>
          <input
            type="number"
            className="px-2 w-24 text-center border-b-[1px] border-b-gray-400"
            name="personal_id"
            id="personal_id"
            onChange={(e) => {
              setUserInfo((c) => ({ ...c, personal_id: e.target.value }));
            }}
          />
        </div>
        <div>
          <label htmlFor="phone_number">شماره موبایل:</label>
          <input
            type="number"
            className="px-2 w-24 text-center border-b-[1px] border-b-gray-400"
            name="phone_number"
            id="phone_number"
            onChange={(e) => {
              setUserInfo((c) => ({ ...c, phone_number: e.target.value }));
            }}
          />
        </div>
        <div className="m-6 flex items-center justify-center gap-4">
          <button
            type="submit"
            // onClick={(e) => postData(e)}
            className="p-2 pb-4 px-8 bg-green-300 text-black rounded-full"
          >
            ثبت‌نام
          </button>
          <Link
            className="p-2 pb-4 px-8 bg-red-200 text-black rounded-full"
            href={"/teacher"}
          >
            بازگشت
          </Link>
        </div>
      </form>
    </div>
  );
}
