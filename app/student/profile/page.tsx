"use client";

import { useState } from "react";

type userData = {
  age?: number;
  branch?: string;
  city?: string;
  createdAt?: string;
  grade?: number;
  id?: number;
  name?: string;
  national_id?: string;
  phone_number?: string;
  school?: string;
  updatedAt?: string;
};

export default function StudentProfile() {
  const [changedData, setChangedData] = useState({});
  const [userData, setUserData] = useState<userData>({});

  if (Object.keys(userData).length === 0) {
    fetch("/api/students/find_user")
      .then((res) => res.json())
      .then((data) => setUserData(() => data.user));
  }

  async function sendRequest(data: Record<string, string | number>) {
    fetch("/api/students/edit_user", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((res) => res.json())
      .then((data) =>
        data.success
          ? alert("اطلاعات ثبت شد")
          : alert("خطا. لطفا دوباره امتحان کنید")
      );
  }

  async function deleteUser() {
    // "are you sure" pop-up window.
    fetch("api/students/delete_user", {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
    })
      .then((data) => data.json())
      .then((user) => {
        if (user.success) {
          window.location.href = "/student";
        } else {
          alert("حذف کاربر انجام نشد! \br لطفا مجددا امتحان کنید.");
        }
      });
  }

  return (
    <div className="w-screen pt-4">
      <form
        className="mx-4 flex flex-col gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (Object.keys(changedData).length) {
            sendRequest(changedData);
          } else {
            alert("اطلاعات تغییری نکرده است");
          }
        }}
      >
        <div className="flex justify-between">
          <label htmlFor="name">نام: </label>
          <input
            id="name"
            type="text"
            defaultValue={userData.name}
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
            defaultValue={userData.national_id}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, national_id: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="phone_number">تلفن: </label>
          <input
            id="phone_number"
            type="text"
            defaultValue={userData.phone_number}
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
            defaultValue={userData.age}
            onChange={(e) =>
              setChangedData((c) => ({ ...c, age: e.target.value }))
            }
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          />
        </div>
        <div className="flex justify-between">
          <label htmlFor="city">شهر: </label>
          <select
            id="city"
            value={userData.city}
            onChange={(e) => {
              setUserData((c) => ({ ...c, city: e.target.value }));
              setChangedData((c) => ({ ...c, city: e.target.value }));
            }}
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="Yasuj">یاسوج</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="school">مدرسه: </label>
          <select
            id="school"
            value={userData.school}
            onChange={(e) => {
              setUserData((c) => ({ ...c, school: e.target.value }));
              setChangedData((c) => ({ ...c, school: e.target.value }));
            }}
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="tangari">تنگاری</option>
            <option value="mofateh">مفتح</option>
            <option value="malek_ashtar">مالک اشتر</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="grade">کلاس: </label>
          <select
            id="grade"
            value={userData.grade}
            onChange={(e) => {
              setUserData((c) => ({ ...c, grade: Number(e.target.value) }));
              setChangedData((c) => ({ ...c, grade: e.target.value }));
            }}
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="7">هفتم</option>
            <option value="8">هشتم</option>
            <option value="9">نهم</option>
          </select>
        </div>
        <div className="flex justify-between">
          <label htmlFor="branch">شعبه: </label>
          <select
            id="branch"
            value={userData.branch}
            onChange={(e) => {
              setUserData((c) => ({ ...c, branch: e.target.value }));
              setChangedData((c) => ({ ...c, branch: e.target.value }));
            }}
            className="px-2 pb-1 w-2/3 h-full bg-white rounded-full"
          >
            <option value="a">الف</option>
            <option value="b">ب</option>
            <option value="g">ج</option>
            <option value="d">د</option>
            <option value="z">بدون شعبه</option>
          </select>
        </div>
        <div className="mt-8 text-center">
          <button className="px-5 pb-2 bg-purple-400 text-black rounded-full text-2xl">
            اعمال تغییرات
          </button>
        </div>
      </form>
      <button
        onClick={() => {
          deleteUser();
        }}
        className="my-7 mx-6 pb-1 px-10 text-center text-red-600 text-md border-1 border-black bg-white rounded-sm"
      >
        حذف حساب کاربری
      </button>
    </div>
  );
}
