import type { LoginDto, RegisterDto } from "../dto/authDto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../libs/prisma";

export const login = async (data: LoginDto) => {
  try {
    const user = await prisma.user.findUnique({
      where: { nis: data.nis },
      select: {
        id: true,
        nis: true,
        password: true,
        role: true,
      },
    });

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET_NOT_SET");
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, secret, {
      expiresIn: "15m",
    });

    return { token };
  } catch (error : any) {
    throw new Error(error.message);
  }
};

export const register = async (data: RegisterDto) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        nis: data.nis,
        password: hashedPassword,
        name: data.name,
        role: data.role,
      },
      select: {
        id: true,
        nis: true,
        name: true,
        classId: true,
        role: true,
      },
    });

    return user;
  } catch (error: any) {
    if (error.code === "P2002") {
      throw new Error("NIS_ALREADY_EXISTS");
    }
    throw error;
  }
};
