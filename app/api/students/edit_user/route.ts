import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type Student = {
  name: string | undefined;
  age: string | undefined;
  national_id: string | undefined;
  phone_number: string | undefined;
  school: string | undefined;
  grade: string | undefined;
  branch: string | undefined;
};

export async function POST(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const userID = cookieStore.get("userID")?.value;
  const user: Student = { ...request };
  await prisma.student.update({
    where: { id: userID },
    data: { 
      user?.name,
      
     },
  });

  return NextResponse.json({ success: true });
}
