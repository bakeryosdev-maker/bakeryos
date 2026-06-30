import { z } from 'zod';

export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T>; error: { message: string; details?: unknown } | null }> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      return {
        data: null as never,
        error: {
          message: 'Validation failed',
          details: result.error.flatten(),
        },
      };
    }
    return { data: result.data, error: null };
  } catch {
    return {
      data: null as never,
      error: { message: 'Invalid JSON body' },
    };
  }
}

export const uuidSchema = z.string().uuid();

export const entityIdSchema = z.object({
  id: z.string().min(1, 'id is required'),
});

export const requiredNameSchema = z.object({
  name: z.string().min(1, 'name is required'),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().int().positive().optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0),
});
