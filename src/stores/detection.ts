import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Detection, Alert, Vehicle, RepaintAnalysis } from '../../shared/types.js';
import { STANDARD_THICKNESS, PANEL_NAMES } from '../../shared/types.js';

const DEFAULT_STANDARD = 110;

function getSafeStandard(panelName: string): number {
  if (!panelName) return DEFAULT_STANDARD;
  const standard = STANDARD_THICKNESS[panelName];
  return standard ?? DEFAULT_STANDARD;
}

export const useDetectionStore = defineStore('detection', () => {
  const vehicles = ref<Vehicle[]>([]);
  const currentVehicle = ref<Vehicle | null>(null);
  const detections = ref<Detection[]>([]);
  const alerts = ref<Alert[]>([]);
  const latestDetections = ref<Map<string, Detection>>(new Map());
  const isConnected = ref(false);
  const repaintAnalysis = ref<RepaintAnalysis | null>(null);

  const detectionData = computed(() => {
    return PANEL_NAMES.map(panel => {
      const detection = latestDetections.value.get(panel);
      const standard = getSafeStandard(panel);
      return {
        panel,
        standard,
        current: detection?.thickness ?? 0,
        status: detection ? getStatus(detection.thickness ?? 0, standard) : 'pending',
      };
    });
  });

  const abnormalCount = computed(() => {
    return alerts.value?.length ?? 0;
  });

  function getStatus(thickness: number, standard: number): 'normal' | 'warning' | 'danger' | 'pending' {
    const safeThickness = thickness ?? 0;
    const safeStandard = standard ?? DEFAULT_STANDARD;
    if (safeStandard <= 0) return 'normal';
    const ratio = safeThickness / safeStandard;
    if (ratio >= 2.0) return 'danger';
    if (ratio >= 1.5) return 'warning';
    return 'normal';
  }

  function setVehicles(data: Vehicle[]) {
    vehicles.value = data ?? [];
  }

  function setCurrentVehicle(vehicle: Vehicle) {
    currentVehicle.value = vehicle ?? null;
  }

  function addDetection(detection: Detection) {
    if (!detection) return;
    const safeDetection: Detection = {
      id: detection.id ?? 0,
      vehicleId: detection.vehicleId ?? 0,
      panelName: detection.panelName ?? '未知部位',
      thickness: detection.thickness ?? 0,
      timestamp: detection.timestamp ?? new Date().toISOString(),
    };
    detections.value.unshift(safeDetection);
    latestDetections.value.set(safeDetection.panelName, safeDetection);
  }

  function addAlert(alert: Alert) {
    if (!alert) return;
    const safeAlert: Alert = {
      id: alert.id ?? 0,
      vehicleId: alert.vehicleId ?? 0,
      panelName: alert.panelName ?? '未知部位',
      thickness: alert.thickness ?? 0,
      threshold: alert.threshold ?? 200,
      level: alert.level ?? 'warning',
      createdAt: alert.createdAt ?? new Date().toISOString(),
    };
    alerts.value.unshift(safeAlert);
  }

  function setDetections(data: Detection[]) {
    detections.value = data ?? [];
    const latest = new Map<string, Detection>();
    (data ?? []).forEach(d => {
      if (!d) return;
      const safePanelName = d.panelName ?? '未知部位';
      const existing = latest.get(safePanelName);
      if (!existing || new Date(d.timestamp ?? 0) > new Date(existing.timestamp ?? 0)) {
        latest.set(safePanelName, d);
      }
    });
    latestDetections.value = latest;
  }

  function setAlerts(data: Alert[]) {
    alerts.value = data ?? [];
  }

  function setConnected(connected: boolean) {
    isConnected.value = connected ?? false;
  }

  function setRepaintAnalysis(analysis: RepaintAnalysis | null) {
    repaintAnalysis.value = analysis ?? null;
  }

  function reset() {
    currentVehicle.value = null;
    detections.value = [];
    latestDetections.value.clear();
    repaintAnalysis.value = null;
  }

  return {
    vehicles,
    currentVehicle,
    detections,
    alerts,
    latestDetections,
    isConnected,
    repaintAnalysis,
    detectionData,
    abnormalCount,
    setVehicles,
    setCurrentVehicle,
    addDetection,
    addAlert,
    setDetections,
    setAlerts,
    setConnected,
    setRepaintAnalysis,
    reset,
  };
});
