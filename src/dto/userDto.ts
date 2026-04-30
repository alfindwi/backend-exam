import { Role } from "@prisma/client";
import { updateUserSchema } from "../schemas/userSchema";
import z from "zod";

export interface createUserDTO {
    nis: string;
    password: string;
    name : string;
    role: Role;
}

export type updateUserDTO = z.infer<typeof updateUserSchema>;

