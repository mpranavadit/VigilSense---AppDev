import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from './supabaseAdmin';

const router = Router();

const workflowNodeSchema = z.object({
  ward_id: z.string().min(1),
  aggregate_motion_density: z.number().min(0),
  call_bell_latency_sec: z.number().int().min(0),
  staff_fatigue_index: z.number().int().min(0).max(100),
});

/** POST /api/workflow-nodes — upserts on `ward_id` (unique, one row per ward). */
router.post('/', async (req: Request, res: Response) => {
  const parsed = workflowNodeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const { data, error } = await supabaseAdmin
    .from('workflow_nodes')
    .upsert(parsed.data, { onConflict: 'ward_id' })
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

export default router;