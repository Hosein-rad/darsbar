import Link from "next/link";

export default function English9th() {
  return (
    <div className="pt-3 text-center h-screen">
      <Link href={"/student/dashboard/learning/english9th/lesson1"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-green-300">
          Lesson 1: Personality
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english9th/lesson2"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-purple-300">
          Lesson 2: Travel
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english9th/lesson3"}>
        <h3 className="h-10 mx-10 my-2 text-xl text-center rounded-2xl bg-blue-300">
          Lesson 3: Festivals & Ceremonies
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english9th/lesson4"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-gray-300">
          Lesson 4: Services
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english9th/lesson5"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-orange-300">
          Lesson 5: Media
        </h3>
      </Link>
      <Link href={"/student/dashboard/learning/english9th/lesson6"}>
        <h3 className="h-10 mx-10 my-2 text-2xl text-center rounded-2xl bg-indigo-300">
          Lesson 6: Health & Injuries
        </h3>
      </Link>
    </div>
  );
}
