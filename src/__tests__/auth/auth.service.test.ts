jest.mock("../../libs/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(),
}));

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { login, register } from "../../service/authService";
import { prisma } from "../../libs/prisma";

describe("Auth Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "secret";
  });

  // ======================
  // REGISTER TEST
  // ======================
  describe("Register", () => {
    it("should register user successfully", async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");

      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: "1",
        nis: "12345",
        name: "Alvin",
        role: "SISWA",
      });

      const result = await register({
        nis: "12345",
        password: "123456",
        name: "Alvin",
        role: "SISWA",
      });

      expect(bcrypt.hash).toHaveBeenCalledWith("123456", 10);
      expect(prisma.user.create).toHaveBeenCalled();

      expect(result).toHaveProperty("id");
      expect(result.nis).toBe("12345");
    });

    it("should throw error if NIS already exists", async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");

      (prisma.user.create as jest.Mock).mockRejectedValue({
        code: "P2002",
      });

      await expect(
        register({
          nis: "12345",
          password: "123456",
          name: "Alvin",
          role: "SISWA",
        })
      ).rejects.toThrow("NIS_ALREADY_EXISTS");
    });
  });

  // ======================
  // LOGIN TEST
  // ======================
  describe("Login", () => {
    it("should login successfully", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: "1",
        nis: "12345",
        password: "hashedPassword",
        role: "SISWA",
      });

      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue("token123");

      const result = await login({
        nis: "12345",
        password: "123456",
      });

      expect(prisma.user.findUnique).toHaveBeenCalled();
      expect(bcrypt.compare).toHaveBeenCalledWith(
        "123456",
        "hashedPassword"
      );
      expect(jwt.sign).toHaveBeenCalled();

      expect(result.token).toBe("token123");
    });

    it("should throw error if user not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        login({
          nis: "12345",
          password: "123456",
        })
      ).rejects.toThrow("INVALID_CREDENTIALS");
    });

    it("should throw error if password wrong", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: "1",
        nis: "12345",
        password: "hashedPassword",
        role: "SISWA",
      });

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        login({
          nis: "12345",
          password: "wrong",
        })
      ).rejects.toThrow("INVALID_CREDENTIALS");
    });
  });
});