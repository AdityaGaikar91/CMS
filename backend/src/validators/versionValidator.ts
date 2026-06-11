import { z } from 'zod';

export const versionParamsSchema = z.object({
  id: z.string().uuid('Invalid post ID format'),
});

export const restoreVersionSchema = z.object({
  id: z.string().uuid('Invalid post ID format'),
  versionId: z.string().uuid('Invalid version ID format'),
});

export const getSingleVersionSchema = z.object({
  id: z.string().uuid('Invalid post ID format'),
  versionId: z.string().uuid('Invalid version ID format'),
});
