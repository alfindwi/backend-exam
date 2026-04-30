import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import * as XLSX from "xlsx";
import z from "zod";
import { createUserDTO, updateUserDTO } from "../dto/userDto";
import { prisma } from "../libs/prisma";
import {
  UserSchema
} from "../schemas/userSchema";

export const createUser = async (data: createUserDTO) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        nis: data.nis,
        password: hashedPassword,
        role: data.role,
      },
      select: {
        id: true,
        nis: true,
        name: true,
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

export const getUserById = async (id: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        nis: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    return user;
  } catch (error: any) {
    throw error;
  }
};

export const getAllUser = async () => {
  try {
    const user = await prisma.user.findMany({
      select: {
        id: true,
        nis: true,
        name: true,
        role: true,
      },
    });

    return user;
  } catch (error: any) {
    throw error;
  }
};

export const updateUser = async (id: string, data: updateUserDTO) => {
  try {
    const updateUser: Prisma.UserUpdateInput = {
      ...(data.nis !== undefined && { nis: data.nis }),
      ...(data.password !== undefined && {
        password: await bcrypt.hash(data.password, 10),
      }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.role !== undefined && { role: data.role }),
    };

    const user = await prisma.user.update({
      where: { id },
      data: updateUser,
      select: {
        id: true,
        nis: true,
        name: true,
        role: true,
      },
    });

    return user;
  } catch (error: any) {
    if (error.code == "P2002") {
      throw new Error("NIS_ALREADY_EXIST");
    }

    if (error.code == "P2025") {
      throw new Error("USER_NOT_FOUND");
    }

    throw error;
  }
};

export const deleteUser = async (id: string) => {
  try {
    const user = await prisma.user.delete({
      where: { id },
    });

    return user;
  } catch (error: any) {
    if (error.code == "P2025") {
      throw new Error("USER_NOT_FOUND");
    }
  }
};

export const importByExcel = async (file: Buffer) => {
  const workbook = XLSX.read(file, { type: "buffer" });
  const sheetName = workbook.SheetNames[0] ?? "";
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error("INVALID_EXCEL_FILE");
  }

  const rawData: any[] = XLSX.utils.sheet_to_json(sheet);

  if (rawData.length === 0) {
    throw new Error("FILE_EMPTY");
  }

  type UserImport = z.infer<typeof UserSchema>;

  const validUser: UserImport[] = [];
  const errors: any[] = [];

  rawData.forEach((row, index) => {
    const result = UserSchema.safeParse(row);

    if (!result.success) {
      errors.push({
        row: index + 2,
        issues: result.error.issues.map((e) => ({
          field: e.path?.[0] ? String(e.path[0]) : "unknown",
          message: e.message,
        })),
      });
      return;
    }

    validUser.push(result.data);
  });

  const usersToInsert = await Promise.all(
    validUser.map(async (user) => ({
      ...user,
      password: await bcrypt.hash(user.password, 10),
    })),
  );

  const result = await prisma.user.createMany({
    data: usersToInsert,
    skipDuplicates: true,
  });

  return {
    summary: {
      total: rawData.length,
      valid: validUser.length,
      inserted: result.count,
      failed: errors.length,
    },
    errors,
  };
};
