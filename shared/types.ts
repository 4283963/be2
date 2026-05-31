export interface Vehicle {
  id: number;
  vin: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  createdAt: string;
}

export interface Detection {
  id: number;
  vehicleId: number;
  panelName: string;
  thickness: number;
  timestamp: string;
}

export interface Alert {
  id: number;
  vehicleId: number;
  panelName: string;
  thickness: number;
  threshold: number;
  level: 'warning' | 'danger';
  createdAt: string;
}

export interface Report {
  id: number;
  vehicleId: number;
  data: string;
  createdAt: string;
}

export const STANDARD_THICKNESS: Record<string, number> = {
  '引擎盖': 120,
  '左前翼子板': 110,
  '右前翼子板': 110,
  '左前门': 100,
  '右前门': 100,
  '左后门': 100,
  '右后门': 100,
  '车顶': 130,
  '后备箱盖': 120,
  '后保险杠': 100,
};

export const ALERT_THRESHOLD = 2.0;
export const WARNING_THRESHOLD = 1.5;

export const PANEL_NAMES = Object.keys(STANDARD_THICKNESS);

export interface DetectionData {
  vehicleId: number;
  panelName: string;
  thickness: number;
}

export interface AlertData {
  vehicleId: number;
  panelName: string;
  thickness: number;
  threshold: number;
  level: 'warning' | 'danger';
}

export const PANEL_ADJACENCY: Record<string, string[]> = {
  '引擎盖': ['左前翼子板', '右前翼子板', '车顶'],
  '左前翼子板': ['引擎盖', '左前门', '车顶'],
  '右前翼子板': ['引擎盖', '右前门', '车顶'],
  '左前门': ['左前翼子板', '左后门', '车顶'],
  '右前门': ['右前翼子板', '右后门', '车顶'],
  '左后门': ['左前门', '后备箱盖', '车顶'],
  '右后门': ['右前门', '后备箱盖', '车顶'],
  '车顶': ['引擎盖', '左前翼子板', '右前翼子板', '左前门', '右前门', '左后门', '右后门', '后备箱盖'],
  '后备箱盖': ['左后门', '右后门', '车顶', '后保险杠'],
  '后保险杠': ['后备箱盖', '左后门', '右后门'],
};

export const REPAINT_MIN_HIGH_PANELS = 4;

export interface RepaintAnalysis {
  vehicleId: number;
  highPanels: string[];
  isLargeAreaRepaint: boolean;
  isAdjacent: boolean;
  highPanelCount: number;
  message: string;
  allPanelStatus: Record<string, {
    thickness: number;
    standard: number;
    ratio: number;
    isHigh: boolean;
  }>;
}
