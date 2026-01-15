
export type DocumentStatus = 'active' | 'warning' | 'expired';

export interface VehicleDocument {
  expiryDate: string;
  lastRenewalDate: string;
  status: DocumentStatus;
  url?: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  soat: VehicleDocument;
  rtm: VehicleDocument; // Revisión Tecnomecánica
  extinguisher: VehicleDocument;
  propertyCardUrl?: string;
  lastUpdate: string;
}

export interface MaintenanceInsight {
  score: number;
  recommendation: string;
  priority: 'low' | 'medium' | 'high';
}
