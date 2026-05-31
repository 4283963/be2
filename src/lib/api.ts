import type { Vehicle, Detection, Alert, Report, RepaintAnalysis } from '../../shared/types.js';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const vehicleApi = {
  create: (data: Omit<Vehicle, 'id' | 'createdAt'>) =>
    request<Vehicle>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAll: () => request<Vehicle[]>('/vehicles'),
  getById: (id: number) => request<Vehicle>(`/vehicles/${id}`),
};

export const detectionApi = {
  create: (data: { vehicleId: number; panelName: string; thickness: number }) =>
    request<{ detection: Detection; alert: Alert | null }>('/detection', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getByVehicle: (vehicleId: number) =>
    request<Detection[]>(`/detection/vehicle/${vehicleId}`),
  getLatest: (vehicleId: number) =>
    request<Detection[]>(`/detection/vehicle/${vehicleId}/latest`),
  getAlerts: (vehicleId?: number) =>
    request<Alert[]>(`/detection/alerts${vehicleId ? `?vehicleId=${vehicleId}` : ''}`),
  getRepaintAnalysis: (vehicleId: number) =>
    request<RepaintAnalysis>(`/detection/repaint-analysis/${vehicleId}`),
};

export const reportApi = {
  create: (data: { vehicleId: number; data: Record<string, unknown> }) =>
    request<Report>('/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAll: (vehicleId?: number) =>
    request<Report[]>(`/reports${vehicleId ? `?vehicleId=${vehicleId}` : ''}`),
  getById: (id: number) => request<Report>(`/reports/${id}`),
};
