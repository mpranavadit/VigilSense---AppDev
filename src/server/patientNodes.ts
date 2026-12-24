import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from './supabaseAdmin';

const router = Router();

const patientNodeSchema = z.object({
  ward_id: z.string().min(1).default('WARD-3B'),
  bed_id: z.string().min(1),
  patient_alias: z.string().min(1),
  hrv_suppression_index: z.number().min(0).max(1),
  spo2_percentage: z.number().int().min(0).max(100),
  heart_rate_bpm: z.number().int().min(0).max(250),
  anomaly_score: z.number().int().min(0).max(100),
});

/**
 * POST /api/patient-nodes
 * Upserts on `bed_id` (unique) — a bed's QRB2210 node calls this once per
 * evaluation window and the row updates in place rather than accumulating
 * a history table, matching the schema as given.
 */
router.post('/', async (req: Request, res: Response) => {
  const parsed = patientNodeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const { data, error } = await supabaseAdmin
    .from('patient_nodes')
    .upsert(parsed.data, { onConflict: 'bed_id' })
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

export default router;