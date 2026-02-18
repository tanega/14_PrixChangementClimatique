import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET() {
  const connection = await getConnection();
  const reader = await connection.runAndReadAll(`
    SELECT
      com_code,
      com_name,
      dep_code,
      dep_name,
      reg_code,
      reg_name,
      epci_code,
      epci_name,
      com_name_upper,
      com_area_code,
      com_type,
      geo_point_2d
    FROM communes
    ORDER BY com_code
  `);

  return NextResponse.json(reader.getRowObjects());
}
