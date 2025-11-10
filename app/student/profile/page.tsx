"use client";

import { useState } from "react";

export default function StudentProfile() {
  const [changedData, setChangedData] = useState({});

  console.log(changedData);

  return (
    <div className="w-screen pt-4">
      <div className="mx-4 flex flex-col gap-1">
        <div className="flex justify-between">
          <label htmlFor="name">نام: </label>
          <input
            id="name"
            type="text"
            defaultValue="حسین حسینی"
            onChange={(e) =>
              setChangedData((c) => ({ ...c, name: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="national_id">کدملی: </label>
          <input
            id="national_id"
            type="number"
            defaultValue={"4213215544"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, national_id: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">تلفن: </label>
          <input
            id="phone_number"
            type="text"
            defaultValue={"09173213456"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, phone_number: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="age">سن: </label>
          <input
            id="age"
            type="number"
            defaultValue={"16"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, age: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">شهر: </label>
          <select
            id="city"
            defaultValue="یاسوج"
            onChange={(e) =>
              setChangedData((c) => ({ ...c, city: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="Yasuj">یاسوج</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">مدرسه: </label>
          <select
            id="school"
            defaultValue={"تنگاری"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, school: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="tangari">تنگاری</option>
            <option value="mofateh">مفتح</option>
            <option value="malek_ashtar">مالک اشتر</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">کلاس: </label>
          <select
            id="grade"
            defaultValue={"هفتم"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, grade: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="7">هفتم</option>
            <option value="8">هشتم</option>
            <option value="9">نهم</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="name">شعبه: </label>
          <select
            id="branch"
            defaultValue={"ج"}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, branch: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="a">الف</option>
            <option value="b">ب</option>
            <option value="g">ج</option>
            <option value="d">د</option>
            <option value="z">بدون شعبه</option>
          </select>
        </div>
      </div>
      <div className="mt-8 text-center">
        <button className="px-5 pb-2 bg-purple-400 text-black rounded-full text-2xl">
          اعمال تغییرات
        </button>
        <p className="m-6 pb-1 text-red-600 text-md border-1 border-black bg-white rounded-sm">حذف حساب کاربری</p>
      </div>
    </div>
  );
}
