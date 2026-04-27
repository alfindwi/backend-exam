import type { Role } from "../../generated/prisma/client.js";

export interface RegisterDto {
  nis: string;
  password: string;
  name : string;
  role: Role;
}

export interface LoginDto {
  nis: string;
  password: string;
}