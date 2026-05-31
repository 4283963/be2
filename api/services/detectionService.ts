import { getDb } from '../db/index.js';
import type { Detection, Alert, DetectionData } from '../../shared/types.js';
import { STANDARD_THICKNESS, ALERT_THRESHOLD, WARNING_THRESHOLD, PANEL_ADJACENCY, REPAINT_MIN_HIGH_PANELS } from '../../shared/types.js';
import type { RepaintAnalysis } from '../../shared/types.js';

const DEFAULT_STANDARD_THICKNESS = 110;

function getSafeStandardThickness(panelName: string): number {
  if (!panelName) {
    return DEFAULT_STANDARD_THICKNESS;
  }
  const standard = STANDARD_THICKNESS[panelName];
  return standard ?? DEFAULT_STANDARD_THICKNESS;
}

function validateDetectionData(data: DetectionData): DetectionData {
  return {
    vehicleId: data.vehicleId ?? 0,
    panelName: data.panelName ?? '未知部位',
    thickness: data.thickness ?? 0,
  };
}

export async function addDetection(data: DetectionData): Promise<{ detection: Detection; alert: Alert | null }> {
  const db = getDb();
  
  const safeData = validateDetectionData(data);
  
  const result = await db.run(
    'INSERT INTO Detection (vehicleId, panelName, thickness) VALUES (?, ?, ?)',
    safeData.vehicleId, safeData.panelName, safeData.thickness
  );
  
  const detection = await db.get<Detection>(
    'SELECT * FROM Detection WHERE id = ?',
    result.lastID
  );
  
  if (!detection) {
    throw new Error('Failed to add detection');
  }
  
  const alert = await checkAndCreateAlert(safeData);
  
  return { detection, alert };
}

export async function checkAndCreateAlert(data: DetectionData): Promise<Alert | null> {
  const safeData = validateDetectionData(data);
  const standard = getSafeStandardThickness(safeData.panelName);
  
  if (safeData.thickness <= 0) {
    return null;
  }
  
  const ratio = safeData.thickness / standard;
  let level: 'warning' | 'danger' | null = null;
  
  if (ratio >= ALERT_THRESHOLD) {
    level = 'danger';
  } else if (ratio >= WARNING_THRESHOLD) {
    level = 'warning';
  }
  
  if (!level) return null;
  
  const db = getDb();
  const threshold = standard * (level === 'danger' ? ALERT_THRESHOLD : WARNING_THRESHOLD);
  
  const result = await db.run(
    'INSERT INTO Alert (vehicleId, panelName, thickness, threshold, level) VALUES (?, ?, ?, ?, ?)',
    safeData.vehicleId, safeData.panelName, safeData.thickness, threshold, level
  );
  
  const alert = await db.get<Alert>(
    'SELECT * FROM Alert WHERE id = ?',
    result.lastID
  );
  
  return alert ?? null;
}

export async function getDetectionsByVehicle(vehicleId: number): Promise<Detection[]> {
  const db = getDb();
  const detections = await db.all<Detection[]>(
    'SELECT * FROM Detection WHERE vehicleId = ? ORDER BY timestamp DESC',
    vehicleId
  );
  return detections ?? [];
}

export async function getLatestDetections(vehicleId: number): Promise<Detection[]> {
  const db = getDb();
  const detections = await db.all<Detection[]>(`
    SELECT d.*
    FROM Detection d
    INNER JOIN (
      SELECT panelName, MAX(timestamp) as maxTime
      FROM Detection
      WHERE vehicleId = ?
      GROUP BY panelName
    ) latest ON d.panelName = latest.panelName AND d.timestamp = latest.maxTime
    WHERE d.vehicleId = ?
  `, vehicleId, vehicleId);
  return detections ?? [];
}

export async function getAlerts(vehicleId?: number): Promise<Alert[]> {
  const db = getDb();
  let alerts: Alert[];
  if (vehicleId) {
    alerts = await db.all<Alert[]>(
      'SELECT * FROM Alert WHERE vehicleId = ? ORDER BY createdAt DESC',
      vehicleId
    );
  } else {
    alerts = await db.all<Alert[]>('SELECT * FROM Alert ORDER BY createdAt DESC LIMIT 100');
  }
  return alerts ?? [];
}

export function getStandardThicknessWithFallback(panelName: string): { 
  standard: number; 
  isDefault: boolean;
  warningThreshold: number;
  dangerThreshold: number;
} {
  const standard = getSafeStandardThickness(panelName);
  const isDefault = !STANDARD_THICKNESS[panelName];
  return {
    standard,
    isDefault,
    warningThreshold: standard * WARNING_THRESHOLD,
    dangerThreshold: standard * ALERT_THRESHOLD,
  };
}

function checkAdjacentPanels(highPanels: string[]): boolean {
  if (highPanels.length < REPAINT_MIN_HIGH_PANELS) return false;
  
  const highSet = new Set(highPanels);
  let adjacentCount = 0;
  
  for (const panel of highPanels) {
    const neighbors = PANEL_ADJACENCY[panel] ?? [];
    const hasHighNeighbor = neighbors.some(n => highSet.has(n));
    if (hasHighNeighbor) {
      adjacentCount++;
    }
  }
  
  return adjacentCount >= REPAINT_MIN_HIGH_PANELS - 1;
}

export async function analyzeLargeAreaRepaint(vehicleId: number): Promise<RepaintAnalysis> {
  const detections = await getLatestDetections(vehicleId);
  
  const allPanelStatus: RepaintAnalysis['allPanelStatus'] = {};
  const highPanels: string[] = [];
  
  for (const panelName of Object.keys(STANDARD_THICKNESS)) {
    const detection = detections.find(d => d.panelName === panelName);
    const standard = getSafeStandardThickness(panelName);
    const thickness = detection?.thickness ?? 0;
    const ratio = standard > 0 ? thickness / standard : 0;
    const isHigh = ratio >= WARNING_THRESHOLD;
    
    allPanelStatus[panelName] = {
      thickness,
      standard,
      ratio: Math.round(ratio * 100) / 100,
      isHigh,
    };
    
    if (isHigh) {
      highPanels.push(panelName);
    }
  }
  
  const isAdjacent = checkAdjacentPanels(highPanels);
  const isLargeAreaRepaint = highPanels.length >= REPAINT_MIN_HIGH_PANELS && isAdjacent;
  
  let message = '';
  if (isLargeAreaRepaint) {
    message = `检测到 ${highPanels.length} 个相邻板件漆面厚度同时偏高（${highPanels.join('、')}），该车疑似做过全车侧面大面积翻新，需要重点检查内部 A 柱和 B 柱有没有变形。`;
  } else if (highPanels.length >= REPAINT_MIN_HIGH_PANELS) {
    message = `检测到 ${highPanels.length} 个板件漆面厚度偏高，但彼此不相邻，暂不判定为大面积翻新。`;
  } else if (highPanels.length > 0) {
    message = `检测到 ${highPanels.length} 个板件漆面厚度偏高，未达到大面积翻新判定标准。`;
  } else {
    message = '所有检测板件漆面厚度均在正常范围内。';
  }
  
  return {
    vehicleId,
    highPanels,
    isLargeAreaRepaint,
    isAdjacent,
    highPanelCount: highPanels.length,
    message,
    allPanelStatus,
  };
}
