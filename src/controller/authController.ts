import { ZodError } from "zod";
import { loginSchema, registerSchema } from "../schemas/authSchema";
import * as authService from "../service/authService";
import type { Request, Response } from "express";

export const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.login(req.body);

    res.status(200).json({
      message: "Login berhasil",
      token: result.token,
    });
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        errors: error.issues.map((err) => ({
          message: err.message,
        })),
      });
    }

    if (error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        message: "NIS atau password salah",
      });
    }

    if (error.message === "JWT_SECRET_NOT_SET") {
      return res.status(500).json({
        message: "JWT_SECRET belum diset di environment variables",
      });
    }

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const validateData = registerSchema.parse(req.body);
    const result = await authService.register(validateData);

    res.status(201).json({
      message: "Register berhasil",
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        errors: error.issues.map((err) => ({
          message: err.message,
        })),
      });
    }

    if (error instanceof Error && error.message === "NIS_ALREADY_EXISTS") {
      return res.status(400).json({
        message: "Nis Sudah Terdaftar",
      });
    }

    console.log(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
