import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(): Promise<Response> {
  // --- save to Cookies --> check it first, if didn't exist --> request from DB
  const cookieStore = await cookies();
  const userID = cookieStore.get("userID")?.value;
  const user = await prisma.student.findUnique({
    where: { id: Number(userID) },
  });

  return NextResponse.json({ success: true, user: user });
}
