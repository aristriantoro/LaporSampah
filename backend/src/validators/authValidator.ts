import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(120, 'Nama lengkap maksimal 120 karakter.'),
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.')
      .max(255, 'Email maksimal 255 karakter.'),
    password: z
      .string({ required_error: 'Password wajib diisi.' })
      .min(8, 'Password minimal 8 karakter.')
      .max(128, 'Password maksimal 128 karakter.'),
    confirmPassword: z.string({ required_error: 'Konfirmasi password wajib diisi.' }),
    privacyAccepted: z.literal(true, {
      errorMap: () => ({ message: 'Anda harus menyetujui kebijakan privasi singkat.' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.'),
  password: z.string({ required_error: 'Password wajib diisi.' }).min(1, 'Password wajib diisi.'),
});
