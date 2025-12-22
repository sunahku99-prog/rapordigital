import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions as any) as any;

export const GET = handler
export const POST = handler
