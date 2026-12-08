import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";

export async function GET(req: NextRequest) {
  // Read the auth token cookie
  const authToken = req.cookies.get("auth-token");
  console.log(authToken);

  const user = await jose.jwtVerify(
    authToken?.value || "",
    new TextEncoder().encode(process.env.JOSE_JWT_SECRET),
  );

  console.log(user);

  return NextResponse.json({
    message: "Get Request received /api/produtcs/",
  });
}
