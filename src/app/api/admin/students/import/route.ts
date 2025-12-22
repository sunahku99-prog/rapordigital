import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type");

    let rows: any[] = [];

    if (contentType?.includes("multipart/form-data")) {
      // Handle file upload
      const formData = await request.formData();
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const XLSX = (await import("xlsx")).default;
      const workbook = XLSX.read(buffer, { type: "array" });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(worksheet);
    } else if (contentType?.includes("application/json")) {
      // Handle JSON body
      const body = await request.json();
      rows = body.rows || [];
    } else {
      return NextResponse.json(
        { error: "Unsupported content type" },
        { status: 400 }
      );
    }

    let imported = 0;

    for (const row of rows) {
      const nisn = String(row.NISN || row.nisn || "").trim();
      const nama = String(row["NAMA SISWA"] || row.nama || "").trim();
      const kelas = String(row.KELAS || row.kelas || "").trim() || null;
      const orangTua = String(row["NAMA ORANG TUA"] || row.orangTua || "").trim() || null;

      if (!nisn) continue;

      await prisma.student.upsert({
        where: { nisn },
        update: {
          name: nama || undefined,
          className: kelas || undefined,
          parentName: orangTua || undefined,
        },
        create: {
          nisn,
          name: nama,
          className: kelas,
          parentName: orangTua,
        },
      });

      imported++;
    }

    return NextResponse.json({
      message: `Successfully imported/updated ${imported} students`,
      count: imported,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to import students" },
      { status: 500 }
    );
  }
}
