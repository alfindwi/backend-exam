import { z } from "zod";

export const registerSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  name: z.string().min(1, "Nama tidak boleh kosong"),
  role: z.enum(["ADMIN", "SISWA", "GURU", "PENGAWAS"]).default("SISWA"),
});

export const loginSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter").optional(),
  password: z.string().min(6, "Password minimal 6 karakter").optional(),
});
