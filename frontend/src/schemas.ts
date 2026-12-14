import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Podaj poprawny adres e-mail.'),
  password: z.string().min(1, 'Podaj hasło.'),
});

export const registerSchema = z
  .object({
    email: z.string().email('Podaj poprawny adres e-mail.'),
    password: z.string().min(8, 'Hasło musi mieć co najmniej 8 znaków.'),
    confirm: z.string().min(1, 'Powtórz hasło.'),
  })
  .refine((v) => v.password === v.confirm, {
    message: 'Hasła różnią się od siebie.',
    path: ['confirm'],
  });

export const bookSchema = z.object({
  title: z.string().trim().min(1, 'Podaj tytuł.'),
  author: z.string().trim().min(1, 'Podaj autora.'),
  pages: z.coerce.number().int().min(1, 'Podaj liczbę stron (min. 1).').optional().or(z.literal(0)),
  coverUrl: z.string().trim().optional(),
  shelfId: z.string().min(1, 'Wybierz regał.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type BookValues = z.infer<typeof bookSchema>;
