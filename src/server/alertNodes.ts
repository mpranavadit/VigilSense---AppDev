import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from './supabaseAdmin';

const router = Router();

const alertNodeSchema = z.object({
  ward_id: z.string().min(1),
  title: z.string().min(1),
  message: z.string().min(1),
  severity: z.enum(['normal', 'elevated', 'alert']),
  source: z.string().min(1),
  patient_id: z.string().optional(),
});

router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('alert_events')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data ?? []);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unable to fetch alert feed',
    });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const parsed = alertNodeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('alert_events')
      .insert(parsed.data)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unable to create alert event',
    });
  }
});

export default router;
