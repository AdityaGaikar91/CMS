import { z } from 'zod';

export const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.object({}).passthrough(), // Accepts any valid JSON object for Tiptap
  excerpt: z.string().optional(),
});

export const updatePostSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.object({}).passthrough(),
  excerpt: z.string().optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
