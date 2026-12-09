import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import {
  InvalidUserInformationException,
  isHasPermission,
  UserNotFoundException,
} from "@/utils/auth";
import { Permission } from "@/app/generated/prisma/enums";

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

export async function POST(req: NextRequest) {
  try {
    const isAllowed = await isHasPermission(req, Permission.CREATE_PRODUCT);
    if (!isAllowed) {
      return NextResponse.json(
        { message: "You do not have permission to create a product" },
        { status: 403 },
      );
    }

    return NextResponse.json(
      {
        message: "You are allowed to create a product",
      },
      { status: 200 },
    );
  } catch (err) {
    if (err instanceof UserNotFoundException) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (err instanceof InvalidUserInformationException) {
      return NextResponse.json(
        { message: "Invalid user information" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
