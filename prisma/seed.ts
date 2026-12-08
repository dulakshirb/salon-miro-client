import {
  PrismaClient,
  Prisma,
  Role,
  Permission,
} from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    email: "admin@salonmiro.com",
    firstName: "Admin",
    lastName: "User",
    password: "$2b$12$Nsimatq5Zm0HTABpjU1mdeyzfX5QHllumZvtzWWINCK1YaES/t0Um",
    role: Role.ADMIN,
    permissions: [Permission.ALL],
  },
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();
