import Link from "next/link";

export default function English7th() {
  return (
    <div className="pt-3 text-center h-screen">
      <Link href={"/student/dashboard/learning/english7th/lesson1"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-green-300">
          Lesson 1: My Name
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson2"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl jus bg-purple-300">
          Lesson 2: My Classmates
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson3"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-blue-300">
          Lesson 3: My Age
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson4"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-gray-300">
          Lesson 4: My Family
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson5"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-orange-300">
          Lesson 5: My Appearance
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson6"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-indigo-300">
          Lesson 6: My house
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson7"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-teal-300">
          Lesson 7: My Address
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english7th/lesson8"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-red-300">
          Lesson 8: My Favorite Food
        </h3>
      </Link>
    </div>
  );
}
