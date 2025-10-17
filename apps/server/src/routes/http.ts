import type { Express, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

export function registerRoutes(app: Express) {
  app.get('/health', (_req: Request, res: Response) => {
    res.status(StatusCodes.OK).json({ ok: true });
  });
}
