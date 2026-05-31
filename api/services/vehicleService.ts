import { getDb } from '../db/index.js';
import type { Vehicle } from '../../shared/types.js';

function validateVehicleData(data: Omit<Vehicle, 'id' | 'createdAt'>): Omit<Vehicle, 'id' | 'createdAt'> {
  return {
    vin: data.vin ?? 'UNKNOWN_VIN_' + Date.now(),
    brand: data.brand ?? '未知品牌',
    model: data.model ?? '未知型号',
    year: data.year ?? new Date().getFullYear(),
    color: data.color ?? '未知',
  };
}

export async function createVehicle(data: Omit<Vehicle, 'id' | 'createdAt'>): Promise<Vehicle> {
  const db = getDb();
  
  const safeData = validateVehicleData(data);
  
  const result = await db.run(
    'INSERT INTO Vehicle (vin, brand, model, year, color) VALUES (?, ?, ?, ?, ?)',
    safeData.vin, safeData.brand, safeData.model, safeData.year, safeData.color
  );
  
  const vehicle = await db.get<Vehicle>(
    'SELECT * FROM Vehicle WHERE id = ?',
    result.lastID
  );
  
  if (!vehicle) {
    throw new Error('Failed to create vehicle');
  }
  
  return vehicle;
}

export async function getVehicles(): Promise<Vehicle[]> {
  const db = getDb();
  const vehicles = await db.all<Vehicle[]>('SELECT * FROM Vehicle ORDER BY createdAt DESC');
  return vehicles ?? [];
}

export async function getVehicleById(id: number): Promise<Vehicle | undefined> {
  const db = getDb();
  const vehicle = await db.get<Vehicle>('SELECT * FROM Vehicle WHERE id = ?', id);
  return vehicle ?? undefined;
}
