import { NextResponse } from "next/server";
import { communesTableExists, initCommunes } from "@/lib/db";

export async function GET() {
  const exists = await communesTableExists();
  return NextResponse.json({ exists });
}

export async function POST() {
  await initCommunes();
  return NextResponse.json({ ok: true });
}
