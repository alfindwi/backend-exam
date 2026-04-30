import { Response, Request } from "express";
import * as userService from "../service/userService";
import { createUserSchema, updateUserSchema } from "../schemas/userSchema";
import { ZodError } from "zod";

export const createUser = async (req: Request, res: Response) => {
  try {
    const validateData = createUserSchema.parse(req.body);
    const result = await userService.createUser(validateData);

    res.status(201).json({
      message: "User berhasil dibuat",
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

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getAllUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.getAllUser();

    return res.status(200).json({
      message: "User ditemukan",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const result = await userService.getUserById(id);

    return res.status(200).json({
      message: "User ditemukan",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      return res.status(400).json({
        message: "User tidak ditemukan",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const validateData = updateUserSchema.parse(req.body);
    const result = await userService.updateUser(id, validateData);

    return res.status(200).json({
      message: "User berhasil diupdate",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      return res.status(400).json({
        message: "User tidak ditemukan",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    await userService.deleteUser(id);

    return res.status(200).json({
      message: "User berhasil dihapus",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      return res.status(400).json({
        message: "User tidak ditemukan",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const importUserExcel = async (req: Request, res: Response) => {
  try {
    const file = req.file as Express.Multer.File;
    const result = await userService.importByExcel(file.buffer);

    return res.status(200).json({
      message: "User berhasil diimport",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_EXCEL_FILE") {
      return res.status(400).json({
        message: "File Excel Invalid",
      });
    }

    if (error instanceof Error && error.message === "FILE_EMPTY") {
      return res.status(400).json({
        message: "File Excel Kosong",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
