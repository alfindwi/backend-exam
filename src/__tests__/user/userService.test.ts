jest.mock("../../libs/prisma", () => ({
  prisma: {
    user: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      createMany: jest.fn(),
    },
  },
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("xlsx", () => ({
  read: jest.fn(),
  utils: {
    sheet_to_json: jest.fn(),
  },
}));

import { prisma } from "../../libs/prisma";
import * as userService from "../../service/userService";
import bcrypt from "bcrypt";
import * as XLSX from "xlsx";

describe("createUser", () => {
  it("should create user successfully", async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue("hashed");

    (prisma.user.create as jest.Mock).mockResolvedValue({
      id: "1",
      nis: "12345",
      name: "Alvin",
      role: "SISWA",
    });

    const result = await userService.createUser({
      nis: "12345",
      name: "Alvin",
      password: "123456",
      role: "SISWA",
    });

    expect(result).toHaveProperty("id");
    expect(bcrypt.hash).toHaveBeenCalled();
    expect(prisma.user.create).toHaveBeenCalled();
  });

  it("should throw error if NIS duplicate", async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue("hashed");

    (prisma.user.create as jest.Mock).mockRejectedValue({
      code: "P2002",
    });

    await expect(
      userService.createUser({
        nis: "12345",
        name: "Alvin",
        password: "123456",
        role: "SISWA",
      }),
    ).rejects.toThrow("NIS_ALREADY_EXISTS");
  });
});

describe("getUserById", () => {
  it("should return user", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "1",
      nis: "123",
    });

    const result = await userService.getUserById("1");

    expect(result).toHaveProperty("id");
  });

  it("should throw USER_NOT_FOUND", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(userService.getUserById("1")).rejects.toThrow(
      "USER_NOT_FOUND",
    );
  });
});

describe("updateUser", () => {
  it("should update user", async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue("hashed");

    (prisma.user.update as jest.Mock).mockResolvedValue({
      id: "1",
      name: "Updated",
    });

    const result = await userService.updateUser("1", {
      name: "Updated",
      password: "123456",
    });

    expect(result.name).toBe("Updated");
  });

  it("should throw USER_NOT_FOUND", async () => {
    (prisma.user.update as jest.Mock).mockRejectedValue({
      code: "P2025",
    });

    await expect(userService.updateUser("1", { name: "A" })).rejects.toThrow(
      "USER_NOT_FOUND",
    );
  });
});

describe("deleteUser", () => {
  it("should delete user", async () => {
    (prisma.user.delete as jest.Mock).mockResolvedValue({});

    const result = await userService.deleteUser("1");

    expect(result).toBeDefined();
  });

  it("should throw USER_NOT_FOUND", async () => {
    (prisma.user.delete as jest.Mock).mockRejectedValue({
      code: "P2025",
    });

    await expect(userService.deleteUser("1")).rejects.toThrow("USER_NOT_FOUND");
  });
});

describe("importByExcel", () => {
  it("should import users", async () => {
    (XLSX.read as jest.Mock).mockReturnValue({
      SheetNames: ["Sheet1"],
      Sheets: {
        Sheet1: {},
      },
    });

    (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
      {
        nis: "12345",
        name: "Alvin",
        password: "123456",
        role: "SISWA",
      },
    ]);

    (bcrypt.hash as jest.Mock).mockResolvedValue("hashed");

    (prisma.user.createMany as jest.Mock).mockResolvedValue({
      count: 1,
    });

    const result = await userService.importByExcel(Buffer.from("dummy"));

    expect(result.summary.inserted).toBe(1);
  });

  it("should throw FILE_EMPTY", async () => {
    (XLSX.read as jest.Mock).mockReturnValue({
      SheetNames: ["Sheet1"],
      Sheets: {
        Sheet1: {},
      },
    });

    (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([]);

    await expect(
      userService.importByExcel(Buffer.from("dummy")),
    ).rejects.toThrow("FILE_EMPTY");
  });
});
