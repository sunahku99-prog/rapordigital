import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const count = await prisma.user.count();
    const subjects = await prisma.subject.count();
    const settings = await prisma.setting.count();

    return Response.json({
      status: "✓ Connected to Neon database",
      counts: {
        users: count,
        subjects,
        settings,
      },
      message: "Database is working correctly!",
    });
  } catch (error) {
    return Response.json(
      {
        status: "✗ Failed to connect",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
