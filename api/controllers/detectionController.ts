import { Router } from 'express';
import type { Request, Response } from 'express';
import * as detectionService from '../services/detectionService.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const result = await detectionService.addDetection(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/vehicle/:vehicleId', async (req: Request, res: Response) => {
  try {
    const detections = await detectionService.getDetectionsByVehicle(Number(req.params.vehicleId));
    res.json(detections);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/vehicle/:vehicleId/latest', async (req: Request, res: Response) => {
  try {
    const detections = await detectionService.getLatestDetections(Number(req.params.vehicleId));
    res.json(detections);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/alerts', async (req: Request, res: Response) => {
  try {
    const vehicleId = req.query.vehicleId ? Number(req.query.vehicleId) : undefined;
    const alerts = await detectionService.getAlerts(vehicleId);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/repaint-analysis/:vehicleId', async (req: Request, res: Response) => {
  try {
    const analysis = await detectionService.analyzeLargeAreaRepaint(Number(req.params.vehicleId));
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
