import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type Student = {
  name?: string | undefined;
  age?: number | undefined;
  national_id?: string | undefined;
  phone_number?: string | undefined;
  school?: string | undefined;
  grade?: number | undefined;
  branch?: string | undefined;
};

export async function POST(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const userID = Number(cookieStore.get("userID")?.value);
  const user: Student = await request.json();

  const numericKeys = ["age", "grade"];
  const convertedData: Record<
    string,
    string | number | undefined | null
  > | null = {};

  for (const key of Object.keys(user) as Array<keyof Student>) {
    const value = user[key];

    if (numericKeys.includes(key)) {
      convertedData[key] = value === "" || value == null ? null : Number(value);
    } else {
      convertedData[key] = value;
    }
  }

  await prisma.student.update({
    where: { id: userID },
    data: { ...convertedData },
  });

  return NextResponse.json({ success: true });
}
