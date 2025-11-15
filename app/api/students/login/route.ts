import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<Response> {
  const {
    national_id,
    phone_number,
  }: { national_id: string; phone_number: string } = await request.json();
  const user = await prisma.student.findUnique({
    where: { national_id, phone_number },
  });

  const userID = user?.id;

  if (user?.national_id && user.phone_number) {
    const cookieStore = await cookies();
    cookieStore.set("auth", "true", {
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    cookieStore.set("userID", String(userID), {
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return NextResponse.json({ success: true, user: user });
  } else {
    return NextResponse.json({ success: false });
  }
}
