import { NextRequest, NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  const connection = await getConnection();
  const prepared = await connection.prepare(
    "SELECT * FROM communes WHERE com_code = $1",
  );
  prepared.bindVarchar(1, code);
  const reader = await prepared.runAndReadAll();

  const rows = reader.getRowObjects();

  if (rows.length === 0) {
    return NextResponse.json({ error: "Commune not found" }, { status: 404 });
  }

  return NextResponse.json(rows[0]);
}
