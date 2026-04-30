import { Router } from "express";
import * as userController from "../controller/userController";
import multer from "multer";

export const userRouter = Router();

userRouter.get("/", userController.getAllUser);
userRouter.post("/create", userController.createUser);
userRouter.get("/:id", userController.getById);
userRouter.put("/update/:id", userController.updateUser);
userRouter.delete("/delete/:id", userController.deleteUser);
userRouter.post(
  "/import",
  multer().single("file"),
  userController.importUserExcel,
);
