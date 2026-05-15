import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { compareSync } from "bcryptjs";
import { signToken, createAuthCookie } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const { username, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    compareSync("dummy", "$2a$12$dummyhashforthesakeoftiming000000000000000000");
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const valid = compareSync(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = await signToken({ userId: user.id, username: user.username });
  const cookie = createAuthCookie(token);

  const response = NextResponse.json({ ok: true, username: user.username });
  response.cookies.set(cookie);
  return response;
}
