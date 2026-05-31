import { getDb } from '../db/index.js';
import type { Report } from '../../shared/types.js';

function validateReportData(data: Record<string, unknown>): string {
  try {
    if (!data || typeof data !== 'object') {
      return JSON.stringify({ generatedAt: new Date().toISOString(), note: 'Empty report data' });
    }
    return JSON.stringify(data);
  } catch (e) {
    return JSON.stringify({ generatedAt: new Date().toISOString(), error: 'Invalid report data' });
  }
}

export async function createReport(vehicleId: number, data: Record<string, unknown>): Promise<Report> {
  const db = getDb();
  
  const safeVehicleId = vehicleId ?? 0;
  const safeData = validateReportData(data);
  
  const result = await db.run(
    'INSERT INTO Report (vehicleId, data) VALUES (?, ?)',
    safeVehicleId, safeData
  );
  
  const report = await db.get<Report>(
    'SELECT * FROM Report WHERE id = ?',
    result.lastID
  );
  
  if (!report) {
    throw new Error('Failed to create report');
  }
  
  return report;
}

export async function getReports(vehicleId?: number): Promise<Report[]> {
  const db = getDb();
  let reports: Report[];
  if (vehicleId) {
    reports = await db.all<Report[]>(
      'SELECT * FROM Report WHERE vehicleId = ? ORDER BY createdAt DESC',
      vehicleId
    );
  } else {
    reports = await db.all<Report[]>('SELECT * FROM Report ORDER BY createdAt DESC LIMIT 100');
  }
  return reports ?? [];
}

export async function getReportById(id: number): Promise<Report | undefined> {
  const db = getDb();
  const report = await db.get<Report>('SELECT * FROM Report WHERE id = ?', id);
  return report ?? undefined;
}
