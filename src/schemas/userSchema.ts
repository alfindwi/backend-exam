import { z } from "zod";

export const updateUserSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter").optional(),
  password: z.string().min(6, "Password minimal 6 karakter").optional(),
  name: z.string().min(1, "Nama tidak boleh kosong").optional(),
  role: z
    .enum(["ADMIN", "SISWA", "GURU", "PENGAWAS"])
    .default("SISWA")
    .optional(),
});

export const UserSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  name: z.string().min(1, "Nama tidak boleh kosong"),
  role: z
    .string()
    .transform((val) => val.toUpperCase())
    .pipe(z.enum(["ADMIN", "SISWA", "GURU", "PENGAWAS"]))
    .optional()
    .default("SISWA"),
});

export type userImportSchema = z.infer<typeof UserSchema>;

export const createUserSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  name: z.string().min(1, "Nama tidak boleh kosong"),
  role: z.enum(["ADMIN", "SISWA", "GURU", "PENGAWAS"]).default("SISWA"),
});
