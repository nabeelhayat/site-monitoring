import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { AppError } from './errorHandler';

export const validate = (schema: ZodSchema) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        next(new AppError(messages.join(', '), 400));
      } else {
        next(error);
      }
    }
  };
};

// Common validation schemas
export const dateRangeSchema = z.object({
  query: z.object({
    start_date: z.string().datetime(),
    end_date: z.string().datetime(),
  }),
  params: z.object({
    site_id: z.string().min(1).max(20),
  }),
});

export const siteIdSchema = z.object({
  params: z.object({
    site_id: z.string().min(1).max(20),
  }),
});
