
export interface VitalsData {
  hr: number;
  spo2: number;
  rr: number;
}

export interface VitalError {
  error: 'low_light' | 'no_face' | 'unknown';
}

export type VitalResponse = VitalsData | VitalError;

export interface HistoryPoint {
  time: string;
  hr: number;
  spo2: number;
  rr: number;
}
