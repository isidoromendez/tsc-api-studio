import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.path}`));
};

/**
 * One place that turns errors into responses. Validation errors become 400 with the
 * field list; known HTTP errors keep their status; anything else is a 500 that does
 * not leak internals to the client.
 */
export function errorHandler(log: (error: unknown) => void = console.error): ErrorRequestHandler {
  return (error, _req, res, _next) => {
    if (error instanceof ZodError) {
      res.status(400).json({
        error: 'Invalid request body',
        details: error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      });
      return;
    }
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message, ...(error.details ? { details: error.details } : {}) });
      return;
    }
    // express.json() reports malformed JSON with a 4xx status.
    const status = (error as { status?: number }).status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      res.status(status).json({ error: 'Malformed request' });
      return;
    }
    log(error);
    res.status(500).json({ error: 'Internal server error' });
  };
}
