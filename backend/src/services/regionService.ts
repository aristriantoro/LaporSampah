import { PoolClient } from 'pg';
import { query } from '../config/database';
import { HttpError } from '../middleware/errorHandler';
import { isValidCoordinate } from '../utils/geo';

export interface SpatialValidationResult {
  inside: boolean;
  kecamatan: string | null;
  kelurahan: string | null;
  locationName: string | null;
}

export async function getRegionsGeoJSON(): Promise<{
  city: {
    type: 'FeatureCollection';
    features: Array<{
      type: 'Feature';
      properties: { id: string; name: string; type: 'city' };
      geometry: unknown;
    }>;
  };
  kecamatan: {
    type: 'FeatureCollection';
    features: Array<{
      type: 'Feature';
      properties: { id: string; name: string; type: 'kecamatan' };
      geometry: unknown;
    }>;
  };
  metadata: {
    source: string;
    edition: string;
    crs: string;
    kecamatanCount: number;
  };
}> {
  const cityRes = await query<{ id: string; name: string; geojson: string }>(
    `SELECT id, name, ST_AsGeoJSON(geometry, 6) AS geojson
     FROM administrative_areas
     WHERE type = 'city'
     LIMIT 1`
  );

  if (cityRes.rows.length === 0) {
    throw new HttpError(
      503,
      'Data batas wilayah resmi Kota Bandar Lampung belum tersedia di database.'
    );
  }

  const kecRes = await query<{ id: string; name: string; geojson: string }>(
    `SELECT id, name, ST_AsGeoJSON(geometry, 6) AS geojson
     FROM administrative_areas
     WHERE type = 'kecamatan'
     ORDER BY name ASC`
  );

  return {
    city: {
      type: 'FeatureCollection',
      features: cityRes.rows.map((row) => ({
        type: 'Feature',
        properties: { id: row.id, name: row.name, type: 'city' },
        geometry: JSON.parse(row.geojson),
      })),
    },
    kecamatan: {
      type: 'FeatureCollection',
      features: kecRes.rows.map((row) => ({
        type: 'Feature',
        properties: { id: row.id, name: row.name, type: 'kecamatan' },
        geometry: JSON.parse(row.geojson),
      })),
    },
    metadata: {
      source: 'Badan Informasi Geospasial (BIG) — Geoservices RBI Batas Wilayah',
      edition: 'Juni 2026',
      crs: 'EPSG:4326 (WGS 84)',
      kecamatanCount: kecRes.rows.length,
    },
  };
}

export async function validatePointInBandarLampung(
  latitude: number,
  longitude: number,
  client?: PoolClient
): Promise<SpatialValidationResult> {
  if (!isValidCoordinate(latitude, longitude)) {
    throw new HttpError(400, 'Koordinat lokasi tidak valid.');
  }

  const exec = client ? client.query.bind(client) : query;

  // Pastikan batas kota tersedia
  const cityExists = await exec<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM administrative_areas WHERE type = 'city'"
  );
  if (Number(cityExists.rows[0]?.count || '0') === 0) {
    throw new HttpError(
      503,
      'Data batas wilayah resmi Kota Bandar Lampung belum dimuat. Pengiriman laporan dinonaktifkan.'
    );
  }

  // Validasi point-in-polygon menggunakan ST_Covers (titik pada batas dihitung di dalam, konsisten dengan Turf ignoreBoundary: false)
  const insideRes = await exec<{ inside: boolean }>(
    `SELECT EXISTS (
       SELECT 1
       FROM administrative_areas
       WHERE type = 'city'
         AND ST_Covers(geometry, ST_SetSRID(ST_MakePoint($1, $2), 4326))
     ) AS inside`,
    [longitude, latitude]
  );

  const inside = Boolean(insideRes.rows[0]?.inside);
  if (!inside) {
    return {
      inside: false,
      kecamatan: null,
      kelurahan: null,
      locationName: null,
    };
  }

  // Tentukan kecamatan via ST_Covers
  const kecRes = await exec<{ name: string }>(
    `SELECT name
     FROM administrative_areas
     WHERE type = 'kecamatan'
       AND ST_Covers(geometry, ST_SetSRID(ST_MakePoint($1, $2), 4326))
     ORDER BY name ASC
     LIMIT 1`,
    [longitude, latitude]
  );

  let kecamatan = kecRes.rows[0]?.name || null;
  if (!kecamatan) {
    // Jika titik berada tepat di tepi antar poligon kecamatan/pantai yang termasuk poligon kota
    const nearestKec = await exec<{ name: string }>(
      `SELECT name
       FROM administrative_areas
       WHERE type = 'kecamatan'
       ORDER BY ST_Distance(geometry, ST_SetSRID(ST_MakePoint($1, $2), 4326)) ASC
       LIMIT 1`,
      [longitude, latitude]
    );
    kecamatan = nearestKec.rows[0]?.name || 'Kota Bandar Lampung';
  }

  // Tentukan kelurahan via ST_Covers (nullable)
  const kelRes = await exec<{ name: string }>(
    `SELECT name
     FROM administrative_areas
     WHERE type = 'kelurahan'
       AND ST_Covers(geometry, ST_SetSRID(ST_MakePoint($1, $2), 4326))
     ORDER BY name ASC
     LIMIT 1`,
    [longitude, latitude]
  );
  const kelurahan = kelRes.rows[0]?.name || null;

  const locationName = kelurahan
    ? `${kelurahan}, ${kecamatan}, Kota Bandar Lampung`
    : `${kecamatan}, Kota Bandar Lampung`;

  return {
    inside: true,
    kecamatan,
    kelurahan,
    locationName,
  };
}
