import 'dotenv/config';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { deviceAuth } from './src/server/deviceAuth';
import patientNodes from './src/server/patientNodes';
import environmentalNodes from './src/server/environmentalNodes';
import workflowNodes from './src/server/workflowNodes';
import alertNodes from './src/server/alertNodes';
import fatigueReadings from './src/server/fatigueReadings';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'ward-digital-twin-server' });
});

// Every ingestion route requires the shared device key — the app itself
// never calls these; it only reads from Supabase directly via the anon key.
app.use('/api/patient-nodes', deviceAuth, patientNodes);
app.use('/api/environmental-nodes', deviceAuth, environmentalNodes);
app.use('/api/workflow-nodes', deviceAuth, workflowNodes);
app.use('/api/alert-nodes', deviceAuth, alertNodes);
app.use('/api/fatigue-readings', deviceAuth, fatigueReadings);

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => {
  console.log(`ward-digital-twin-server listening on :${port}`);
});
