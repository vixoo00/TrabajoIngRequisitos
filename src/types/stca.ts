export type AppTab = 'harvest' | 'quality' | 'chambers' | 'traceability';

export interface WorkerCredential {
  id: string;
  name: string;
  crew: string;
}

export interface WeighingRecord {
  id: string;
  time: string;
  workerName: string;
  workerId: string;
  cuartel: string;
  kg: number;
  synced: boolean;
  createdAt: number;
}

export interface QualityLotOption {
  code: string;
  crop: string;
  sector: string;
  fullLabel: string;
}

export type CalibreValue = 'XL' | 'L' | 'M' | 'S';
export type FirmezaValue = 'Alta (>70 Shore)' | 'Media (55-70 Shore)' | 'Baja (<55 Shore)';
export type FitosanitarioValue = 'Óptimo (Sin daños)' | 'Observación Leve' | 'Rechazo / Cuarentena';

export interface QualityInspectionRecord {
  id: string;
  lotCode: string;
  calibre: CalibreValue;
  firmeza: FirmezaValue;
  fitosanitario: FitosanitarioValue;
  timeLabel: string;
  synced: boolean;
  saveLatencySec: number;
  createdAt: number;
}

export interface ColdChamber {
  id: string;
  sensorId: string;
  title: string;
  product: string;
  temperature: number;
  humidity: number;
  occupancyPct: number;
  palletsUsed: number;
  palletsCapacity: number;
  trendPoints: number[];
  lastReadingSec: number;
}

export interface TraceabilityLot {
  lotCode: string;
  qualityLotCode: string;
  containerCode: string;
  ggn: string;
  cropTitle: string;
  subtitle: string;
  harvestPlace: string;
  harvestTime: string;
  harvestCrew: string;
  calibre: string;
  firmeza: string;
  fito: string;
  chamberName: string;
  chamberTemp: string;
  chamberHumidity: string;
  portName: string;
  portStatus: string;
  avgTemp: string;
  minTemp: string;
  maxTemp: string;
  productImage: string;
  productImageAlt: string;
  portImage: string;
  portLocation: string;
}
