import { NextRequest } from "next/server";
import * as jose from "jose";
import { Permission, Role } from "@/app/generated/prisma/enums";
import UserJWTInfoSchema, { UserJWTInfo } from "@/dto/userJWTInfo";

// user not found exception
export class UserNotFoundException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserNotFoundException";
  }
}

// invalid user information exception
export class InvalidUserInformationException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidUserInformationException";
  }
}

export async function isAuthenticated(req: NextRequest): Promise<boolean> {
  const authToken = req.cookies.get("auth-token");

  if (!authToken) {
    return false;
  }

  try {
    await jose.jwtVerify(
      authToken?.value || "",
      new TextEncoder().encode(process.env.JOSE_JWT_SECRET),
    );

    return true;
  } catch (err) {
    console.log("Error verifying JWT:", err);
    return false;
  }
}

export async function getUserInformation(
  req: NextRequest,
): Promise<UserJWTInfo> {
  if (await isAuthenticated(req)) {
    const authToken = req.cookies.get("auth-token");
    const userInformation = await jose.jwtVerify(
      authToken?.value || "",
      new TextEncoder().encode(process.env.JOSE_JWT_SECRET),
    );

    const user = UserJWTInfoSchema.parse(userInformation.payload);
    if (!user) {
      throw new InvalidUserInformationException("Invalid user information");
    } else {
      return user;
    }
  } else {
    throw new UserNotFoundException("User not found");
  }
}

export async function isHasPermission(
  req: NextRequest,
  permission: Permission,
): Promise<boolean> {
  const user = await getUserInformation(req);

  if (user.permissions.includes(Permission.ALL)) {
    return true;
  }

  if (user.permissions.includes(permission)) {
    return true;
  } else {
    return false;
  }
}

export async function isAdminUser(req: NextRequest) {
  const user = await getUserInformation(req);
  if (user.role === Role.ADMIN) {
    return true;
  }
  return false;
}

export async function isStaffUser(req: NextRequest) {
  const user = await getUserInformation(req);
  if (user.role === Role.STAFF) {
    return true;
  }
  return false;
}

export async function isCustomerUser(req: NextRequest) {
  const user = await getUserInformation(req);
  if (user.role === Role.CUSTOMER) {
    return true;
  }
  return false;
}
