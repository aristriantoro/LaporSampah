import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Pool } from 'pg';

const rootEnv = path.resolve(__dirname, '../../../.env');
const backendEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
else if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv });

interface GeoJSONFeature {
  type: 'Feature';
  properties: Record<string, unknown>;
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: unknown[];
  };
}

interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

function readGeoJSON(filePath: string): GeoJSONFeatureCollection {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File GeoJSON resmi tidak ditemukan: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as GeoJSONFeatureCollection;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur di .env');
  }

  const dataDir = path.resolve(__dirname, '../../../database/data');
  const cityGeo = readGeoJSON(path.join(dataDir, 'bandar_lampung_city_raw.geojson'));
  const kecGeo = readGeoJSON(path.join(dataDir, 'bandar_lampung_kecamatan_raw.geojson'));
  const kelGeo = readGeoJSON(path.join(dataDir, 'bandar_lampung_kelurahan_raw.geojson'));

  if (cityGeo.features.length !== 1) {
    throw new Error(`Diharapkan 1 fitur kota Bandar Lampung, ditemukan ${cityGeo.features.length}`);
  }
  if (kecGeo.features.length !== 20) {
    throw new Error(`Diharapkan 20 fitur kecamatan, ditemukan ${kecGeo.features.length}`);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Bersihkan data wilayah lama agar impor idempoten
    await client.query('DELETE FROM administrative_areas');

    // 1. Insert Kota Bandar Lampung
    const cityFeature = cityGeo.features[0];
    const cityName = String(cityFeature.properties.NAMOBJ || 'Kota Bandar Lampung').trim();
    const cityRes = await client.query<{ id: string }>(
      `INSERT INTO administrative_areas (name, type, geometry, parent_id)
       VALUES (
         $1,
         'city',
         ST_Multi(ST_MakeValid(ST_Force2D(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))),
         NULL
       )
       RETURNING id`,
      [cityName, JSON.stringify(cityFeature.geometry)]
    );
    const cityId = cityRes.rows[0].id;
    console.log(`Kota diimpor: ${cityName} (${cityId})`);

    // 2. Insert 20 Kecamatan
    const kecIdByName = new Map<string, string>();
    for (const f of kecGeo.features) {
      const kecName = String(f.properties.WADMKC || f.properties.NAMOBJ || '').trim();
      if (!kecName) {
        throw new Error('Nama kecamatan kosong pada GeoJSON BIG');
      }
      const res = await client.query<{ id: string }>(
        `INSERT INTO administrative_areas (name, type, geometry, parent_id)
         VALUES (
           $1,
           'kecamatan',
           ST_Multi(ST_MakeValid(ST_Force2D(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))),
           $3
         )
         RETURNING id`,
        [kecName, JSON.stringify(f.geometry), cityId]
      );
      kecIdByName.set(kecName.toLowerCase(), res.rows[0].id);
    }
    console.log(`Kecamatan diimpor: ${kecIdByName.size} kecamatan`);

    // 3. Insert Kelurahan (parent ke kecamatan)
    let kelCount = 0;
    for (const f of kelGeo.features) {
      const kelName = String(f.properties.WADMKD || f.properties.NAMOBJ || '').trim();
      const kecName = String(f.properties.WADMKC || '').trim();
      if (!kelName) continue;

      const parentId = kecIdByName.get(kecName.toLowerCase()) || cityId;
      await client.query(
        `INSERT INTO administrative_areas (name, type, geometry, parent_id)
         VALUES (
           $1,
           'kelurahan',
           ST_Multi(ST_MakeValid(ST_Force2D(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))),
           $3
         )`,
        [kelName, JSON.stringify(f.geometry), parentId]
      );
      kelCount += 1;
    }
    console.log(`Kelurahan diimpor: ${kelCount} kelurahan`);

    // Validasi geometri di PostGIS
    const invalidCheck = await client.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM administrative_areas WHERE NOT ST_IsValid(geometry)'
    );
    if (Number(invalidCheck.rows[0].count) > 0) {
      throw new Error(`Ditemukan ${invalidCheck.rows[0].count} geometri tidak valid di database`);
    }

    await client.query('COMMIT');
    console.log('Seluruh geometri wilayah administratif Kota Bandar Lampung valid dan tersimpan.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Gagal impor data spasial:', err);
  process.exit(1);
});
