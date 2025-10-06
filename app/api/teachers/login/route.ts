import prisma from '@/lib/prisma'
import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<Response> {
  const {national_id, personal_id}: {national_id: string, personal_id: string} = await request.json()
  const user = await prisma.teacher.findUnique({
  where: { national_id,personal_id },
})
  
  if (user?.national_id && user.personal_id) {
  return NextResponse.json({ success: true, user: user })
  } else {
  return NextResponse.json({ success: false})
  }
}