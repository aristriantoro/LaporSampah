import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point } from '@turf/helpers';
import { RegionsResponse } from '../types';

// Titik tengah visual Kota Bandar Lampung (hanya untuk default center peta, bukan validasi batas)
export const BANDAR_LAMPUNG_CENTER: [number, number] = [-5.4292, 105.261];

export function isInsideBandarLampung(
  latitude: number,
  longitude: number,
  regions: RegionsResponse | null
): boolean {
  if (!regions || regions.city.features.length === 0) {
    return false;
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return false;
  }

  // GeoJSON memakai urutan [longitude, latitude]
  const pt = point([longitude, latitude]);
  return regions.city.features.some((feature) =>
    booleanPointInPolygon(pt, feature as never, { ignoreBoundary: false })
  );
}

export function detectKecamatan(
  latitude: number,
  longitude: number,
  regions: RegionsResponse | null
): string | null {
  if (!regions || regions.kecamatan.features.length === 0) {
    return null;
  }
  const pt = point([longitude, latitude]);
  const match = regions.kecamatan.features.find((feature) =>
    booleanPointInPolygon(pt, feature as never, { ignoreBoundary: false })
  );
  return match?.properties.name || null;
}
