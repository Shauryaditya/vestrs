import { db } from "@/lib/db";
import { serializeUser } from "@/lib/serializers";
import type { CreateUserInput } from "@/lib/types";

export const userRepository = {
  async getAll() {
    const users = await db.user.findMany({
      orderBy: { createdAt: "asc" },
    });

    return users.map(serializeUser);
  },
  async getLatest() {
    const user = await db.user.findFirst({
      orderBy: { createdAt: "desc" },
    });

    return user ? serializeUser(user) : undefined;
  },
  async getById(id: string) {
    const user = await db.user.findUnique({
      where: { id },
    });

    return user ? serializeUser(user) : undefined;
  },
  async findByEmail(email: string) {
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    return user ? serializeUser(user) : undefined;
  },
  async create(input: CreateUserInput) {
    const user = await db.user.create({
      data: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        nationality: input.nationality,
        domicile: input.domicile,
        phoneNumber: input.phoneNumber.trim(),
      },
    });

    return serializeUser(user);
  },
};
