import { z } from 'zod';
export const kinds = ['prompt','skill','rule','script'] as const;
export const itemInput = z.object({
  kind: z.enum(kinds),
  title: z.string().trim().min(1,'Enter a title').max(120),
  description: z.string().trim().max(300),
  tags: z.string().trim().max(200),
  filename: z.string().max(200),
  content: z.string().max(20000,'Keep it under 20,000 characters').refine(v => v.trim() !== '', 'Add the content'),
});
export type ItemInput = z.infer<typeof itemInput>;
export const itemPatch = z.object({ favorite: z.boolean().optional(), used: z.literal(true).optional() });
export type ItemPatch = z.infer<typeof itemPatch>;
export type Version = Pick<ItemInput,'title'|'description'|'tags'|'content'> & { id: string; createdAt: string };
export type Item = ItemInput & { favorite: boolean; id: string; createdAt: string; updatedAt: string };
