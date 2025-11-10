import Link from "next/link";

export default function English8th() {
  return (
    <div className="pt-3 text-center h-screen">
      <Link href={"/student/dashboard/learning/english8th/lesson1"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-green-300">
          Lesson 1: My Nationality
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson2"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-purple-300">
          Lesson 2: My Week
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson3"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-blue-300">
          Lesson 3: My Abilities
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson4"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-gray-300">
          Lesson 4: My Health
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson5"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-orange-300">
          Lesson 5: My City
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson6"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-indigo-300">
          Lesson 6: My Village
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english8th/lesson7"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-teal-300">
          Lesson 7: My Hobbies
        </h3>
      </Link>
      \
    </div>
  );
}
