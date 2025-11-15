import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<Response> {
  

  return NextResponse.json({ success: true });
}
