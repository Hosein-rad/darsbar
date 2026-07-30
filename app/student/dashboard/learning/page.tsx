import Link from "next/link";

export default function Learning() {
  return (
    <div className="h-dvh">
      <h1 className="mx-3 my-5 text-2xl">چه درسی می‌خوای بخونی؟</h1>
      {/* MAKE A DROP MENU FOR EACH GRADE (default opened grade = student.grade) */}
      {/* Refactor the repetitive code */}
      <div className="my-5">
        <div className="w-11/12 h-10 mx-auto bg-blue-400 rounded-t-2xl flex justify-between">
          <p className="mx-5 text-xl">هفتم</p>
          <svg
            className="m-1 p-1 bg-blue-300 rounded-full cursor-pointer"
            width="25pt"
            height="25pt"
            viewBox="0 0 48.000000 48.000000"
            preserveAspectRatio="xMidYMid meet"
          >
            <g
              transform="translate(0.000000,48.000000) scale(0.100000,-0.100000)"
              fill="#fff"
            >
              <path
                d="M61 324 c-12 -14 -1 -27 83 -108 l97 -91 96 92 c92 88 95 92 78 109
-17 18 -21 15 -96 -64 l-78 -82 -77 80 c-42 44 -79 80 -83 80 -3 -1 -12 -8
-20 -16z"
              />
            </g>
          </svg>
        </div>
        <div className="w-11/12 mx-auto bg-blue-300 rounded-b-2xl grid grid-cols-3 items-center justify-center">
          <Link
            className="m-2 w-20 h-9 text-center bg-amber-200 rounded-3xl"
            href={"/student/dashboard/learning/english7th"}
          >
            انگلیسی
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
            aria-disabled
          >
            علوم
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
          >
            ریاضی
          </Link>
        </div>
      </div>
      <div className="my-5">
        <div className="w-11/12 h-10 mx-auto bg-blue-400 rounded-t-2xl flex justify-between">
          <p className="mx-5 text-xl">هشتم</p>
          <svg
            className="m-1 p-1 bg-blue-300 rounded-full cursor-pointer"
            width="25pt"
            height="25pt"
            viewBox="0 0 48.000000 48.000000"
            preserveAspectRatio="xMidYMid meet"
          >
            <g
              transform="translate(0.000000,48.000000) scale(0.100000,-0.100000)"
              fill="#fff"
            >
              <path
                d="M61 324 c-12 -14 -1 -27 83 -108 l97 -91 96 92 c92 88 95 92 78 109
-17 18 -21 15 -96 -64 l-78 -82 -77 80 c-42 44 -79 80 -83 80 -3 -1 -12 -8
-20 -16z"
              />
            </g>
          </svg>
        </div>
        <div className="w-11/12 mx-auto bg-blue-300 rounded-b-2xl grid grid-cols-3 items-center justify-center">
          <Link
            className="m-2 w-20 h-9 text-center bg-amber-200 rounded-3xl"
            href={"/student/dashboard/learning/english8th"}
          >
            انگلیسی
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
            aria-disabled
          >
            علوم
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
          >
            ریاضی
          </Link>
        </div>
      </div>
      <div className="my-5">
        <div className="w-11/12 h-10 mx-auto bg-blue-400 rounded-t-2xl flex justify-between">
          <p className="mx-5 text-xl">نهم</p>
          <svg
            className="m-1 p-1 bg-blue-300 rounded-full cursor-pointer"
            width="25pt"
            height="25pt"
            viewBox="0 0 48.000000 48.000000"
            preserveAspectRatio="xMidYMid meet"
          >
            <g
              transform="translate(0.000000,48.000000) scale(0.100000,-0.100000)"
              fill="#fff"
            >
              <path
                d="M61 324 c-12 -14 -1 -27 83 -108 l97 -91 96 92 c92 88 95 92 78 109
-17 18 -21 15 -96 -64 l-78 -82 -77 80 c-42 44 -79 80 -83 80 -3 -1 -12 -8
-20 -16z"
              />
            </g>
          </svg>
        </div>
        <div className="w-11/12 mx-auto bg-blue-300 rounded-b-2xl grid grid-cols-3 items-center justify-center">
          <Link
            className="m-2 w-20 h-9 text-center bg-amber-200 rounded-3xl"
            href={"/student/dashboard/learning/english9th"}
          >
            انگلیسی
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
            aria-disabled
          >
            علوم
          </Link>
          <Link
            className="m-2 w-20 h-9 text-center bg-gray-300 rounded-3xl cursor-not-allowed"
            href={""}
          >
            ریاضی
          </Link>
        </div>
      </div>

      <p className="my-4 w-full h-10 bg-purple-300 text-xl text-center">
        *دروس خاکستری، به زودی اضافه خواهند شد.
      </p>
    </div>
  );
}
