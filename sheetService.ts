
import Papa from 'papaparse';
import { Vehicle } from '../types';
import { calculateStatus } from '../utils';

// URL de la hoja publicada como CSV (GID 1506825194 = ALERTA_CAMIONES)
const PUBLISHED_CSV_URL = `https://docs.google.com/spreadsheets/d/e/2PACX-1vQaRezhWQDPlT9GjObMa5ZbINxmSU74bsMOA2ZOY_PdEMR58wAzlH8zCopGAXusKO1LgHiH1rRhghJS/pub?output=csv&gid=1506825194`;

/**
 * Función para normalizar fechas desde formatos comunes en Sheets (DD/MM/YYYY o YYYY-MM-DD)
 */
const parseFlexibleDate = (dateStr: any): string => {
  if (!dateStr || typeof dateStr !== 'string') return new Date().toISOString().split('T')[0];
  
  const trimmed = dateStr.trim();
  // Caso DD/MM/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  
  const d = new Date(trimmed);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split('T')[0];
  }
  
  return new Date().toISOString().split('T')[0];
};

/**
 * Limpia y valida URLs para asegurar que sean absolutas y válidas para visualización
 */
const cleanUrl = (url: any): string | undefined => {
  if (url === null || url === undefined) return undefined;
  const cleaned = String(url).trim();
  if (cleaned === '' || cleaned.toLowerCase() === 'n/a' || cleaned.toLowerCase() === 'no') return undefined;
  
  // Si no empieza con http, intentamos ver si es una URL válida pegada
  if (cleaned.toLowerCase().startsWith('http')) {
    return cleaned;
  }
  
  // Caso donde el link viene sin protocolo
  if (cleaned.includes('.') && cleaned.length > 4) {
    return `https://${cleaned}`;
  }
  
  return undefined;
};

export const fetchVehiclesFromSheet = async (): Promise<Vehicle[]> => {
  try {
    const response = await fetch(PUBLISHED_CSV_URL);
    if (!response.ok) throw new Error('No se pudo acceder a la hoja de cálculo. Verifica la publicación.');
    
    const csvText = await response.text();
    
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: false, // Usamos índices numéricos para total precisión
        skipEmptyLines: true,
        complete: (results) => {
          const rows = results.data as any[];
          
          // Omitimos la primera fila si es de encabezados
          const dataRows = rows.slice(1);
          
          const vehicles: Vehicle[] = dataRows.map((row, index) => {
            /**
             * Mapeo estricto basado en la estructura de Google Sheets (Índices base 0):
             * C = 2 (Placa)
             * D = 3 (SOAT Fecha)
             * F = 5 (RTM Fecha)
             * K = 10 (Extintor Fecha)
             * T = 19 (Tarjeta Propiedad Link)
             * U = 20 (Link SOAT PDF)
             * V = 21 (Link RTM PDF)
             */
            const plate = String(row[2] || '').toUpperCase().trim();
            const soatExpiry = parseFlexibleDate(row[3]);
            const rtmExpiry = parseFlexibleDate(row[5]);
            const extExpiry = parseFlexibleDate(row[10]);
            
            // Extracción de Links de Documentos
            const propCardUrl = cleanUrl(row[19]);
            const soatUrl = cleanUrl(row[20]);
            const rtmUrl = cleanUrl(row[21]);
            
            const brand = String(row[1] || row[0] || 'Camión').trim();
            const nowStr = new Date().toISOString().split('T')[0];

            return {
              id: `sheet-${index}-${plate || Math.random()}`,
              plate: plate,
              brand: brand,
              model: 'Flota',
              soat: {
                expiryDate: soatExpiry,
                lastRenewalDate: nowStr,
                status: calculateStatus(soatExpiry),
                url: soatUrl // Link de la columna U
              },
              rtm: {
                expiryDate: rtmExpiry,
                lastRenewalDate: nowStr,
                status: calculateStatus(rtmExpiry),
                url: rtmUrl // Link de la columna V
              },
              extinguisher: {
                expiryDate: extExpiry,
                lastRenewalDate: nowStr,
                status: calculateStatus(extExpiry)
              },
              propertyCardUrl: propCardUrl, // Link de la columna T
              lastUpdate: new Date().toISOString()
            };
          }).filter(v => v.plate && v.plate.length >= 3);

          resolve(vehicles);
        },
        error: (error: any) => reject(error)
      });
    });
  } catch (error) {
    console.error('Error fetching sheet:', error);
    throw error;
  }
};
