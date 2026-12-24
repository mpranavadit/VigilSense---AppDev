import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from './supabaseAdmin';

const router = Router();

const environmentalNodeSchema = z.object({
  ward_id: z.string().min(1).default('WARD-3B'),
  room_id: z.string().min(1),
  temperature_c: z.number(),
  relative_humidity: z.number().min(0).max(100),
  air_quality_index: z.number().int().min(0).max(500),
  pathogen_survival_risk: z.number().int().min(0).max(100),
});

/** POST /api/environmental-nodes — upserts on `room_id` (unique). */
router.post('/', async (req: Request, res: Response) => {
  const parsed = environmentalNodeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const { data, error } = await supabaseAdmin
    .from('environmental_nodes')
    .upsert(parsed.data, { onConflict: 'room_id' })
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

export default router;