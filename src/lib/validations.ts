import { z } from "zod";

// Link-stuffed messages are the most common contact-form spam.
const MAX_LINKS = 3;

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  budget: z.string().optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .refine(
      (msg) => (msg.match(/https?:\/\/|www\./gi) ?? []).length <= MAX_LINKS,
      `Please include no more than ${MAX_LINKS} links`
    ),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
