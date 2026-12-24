import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from './supabaseAdmin';

const router = Router();

const fatigueReadingSchema = z.object({
  user_id: z.string().uuid(),
  recorded_at: z.string().datetime({ offset: true }).optional(),
  hrv_rmssd_ms: z.number().finite().min(0),
  hrv_baseline_pct: z.number().finite(),
  // Calibrated skin-conductance value in microsiemens (µS), not raw ADC counts.
  eda_microsiemens: z.number().finite().min(0),
  motion_variability: z.enum(['low', 'normal', 'high']),
  status: z.enum(['normal', 'elevated', 'alert']),
});

/**
 * POST /api/fatigue-readings
 * Receives processed biometric readings from a trusted device/gateway.
 * The GSR/EDA sensor integration must convert its calibrated output to µS.
 */
router.post('/', async (req: Request, res: Response) => {
  const parsed = fatigueReadingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('fatigue_readings')
      .insert(parsed.data)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json(data);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unable to save fatigue reading',
    });
  }
});

export default router;