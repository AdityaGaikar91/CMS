import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().min(2, 'Search query must be at least 2 characters long').max(100, 'Search query must be less than 100 characters'),
});
