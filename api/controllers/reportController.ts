import { Router } from 'express';
import type { Request, Response } from 'express';
import * as reportService from '../services/reportService.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { vehicleId, data } = req.body;
    const report = await reportService.createReport(vehicleId, data);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const vehicleId = req.query.vehicleId ? Number(req.query.vehicleId) : undefined;
    const reports = await reportService.getReports(vehicleId);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const report = await reportService.getReportById(Number(req.params.id));
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
