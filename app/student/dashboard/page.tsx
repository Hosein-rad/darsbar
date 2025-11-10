import Link from "next/link";

export default function StudentDashboard() {
  return (
    <div className="min-h-fit">
      <Link href="/student/dashboard/learning">
        <div className="w-4/5 h-30 my-10 mx-auto rounded-xl bg-blue-950 flex items-center justify-center">
          <h2 className="text-3xl text-white">یادگیری</h2>
        </div>
      </Link>
      <Link href="/student/dashboard/homework">
        <div className="w-4/5 h-30 my-10 mx-auto rounded-xl bg-blue-950 flex items-center justify-center">
          <h2 className="text-3xl text-white">تکلیف</h2>
        </div>
      </Link>
    </div>
  );
}
