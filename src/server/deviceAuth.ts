import type { NextFunction, Request, Response } from 'express';

/**
 * Every hardware node (patient, environmental, workflow) posts with an
 * `x-device-key` header. This is deliberately simple — a shared secret, not
 * per-node auth — because the goal right now is keeping the Supabase
 * service-role key off the devices, not building a full device-identity
 * system. Tighten this before scaling past one ward.
 */
export function deviceAuth(req: Request, res: Response, next: NextFunction): void {
  const key = req.header('x-device-key');
  const expected = process.env.DEVICE_API_KEY;

  if (!expected) {
    res.status(500).json({ error: 'Server misconfigured: DEVICE_API_KEY not set.' });
    return;
  }

  if (!key || key !== expected) {
    res.status(401).json({ error: 'Missing or invalid x-device-key.' });
    return;
  }

  next();
}