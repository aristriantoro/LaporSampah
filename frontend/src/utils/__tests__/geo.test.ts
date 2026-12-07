import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { detectKecamatan, isInsideBandarLampung } from '../geo';
import { formatDateWIB, formatStatusLabel } from '../format';
import { RegionsResponse } from '../../types';

const cityRaw = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '../../../../database/data/bandar_lampung_city_raw.geojson'),
    'utf8'
  )
);
const kecRaw = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '../../../../database/data/bandar_lampung_kecamatan_raw.geojson'),
    'utf8'
  )
);

const regionsFixture: RegionsResponse = {
  city: {
    type: 'FeatureCollection',
    features: cityRaw.features.map((f: { properties: { NAMOBJ: string }; geometry: unknown }, i: number) => ({
      type: 'Feature',
      properties: { id: `city-${i}`, name: f.properties.NAMOBJ, type: 'city' },
      geometry: f.geometry,
    })),
  },
  kecamatan: {
    type: 'FeatureCollection',
    features: kecRaw.features.map((f: { properties: { WADMKC: string }; geometry: unknown }, i: number) => ({
      type: 'Feature',
      properties: { id: `kec-${i}`, name: f.properties.WADMKC, type: 'kecamatan' },
      geometry: f.geometry,
    })),
  },
  metadata: {
    source: 'BIG',
    edition: 'Juni 2026',
    crs: 'EPSG:4326',
    kecamatanCount: kecRaw.features.length,
  },
};

function firstOuterVertex(geometry: { type: string; coordinates: unknown }): [number, number] {
  if (geometry.type === 'Polygon') {
    const coords = geometry.coordinates as number[][][];
    return [coords[0][0][0], coords[0][0][1]];
  }
  const coords = geometry.coordinates as number[][][][];
  return [coords[0][0][0][0], coords[0][0][0][1]];
}

describe('Geospatial validation (Turf.js + Official BIG GeoJSON)', () => {
  it('loads 1 city boundary and 20 kecamatan', () => {
    expect(regionsFixture.city.features).toHaveLength(1);
    expect(regionsFixture.kecamatan.features).toHaveLength(20);
  });

  it('accepts a point clearly inside Kota Bandar Lampung and detects its kecamatan', () => {
    // Titik di tengah Kota Bandar Lampung (sekitar Tanjungkarang Pusat / Enggal)
    const inside = isInsideBandarLampung(-5.4292, 105.261, regionsFixture);
    expect(inside).toBe(true);

    const kec = detectKecamatan(-5.4292, 105.261, regionsFixture);
    expect(kec).toBeTruthy();
  });

  it('accepts a point directly on the BIG boundary vertex (ignoreBoundary: false)', () => {
    const [lng, lat] = firstOuterVertex(regionsFixture.city.features[0].geometry);
    expect(isInsideBandarLampung(lat, lng, regionsFixture)).toBe(true);
  });

  it('rejects points outside Kota Bandar Lampung (neighboring regencies, other cities, invalid coords)', () => {
    // Kota Metro / Lampung Tengah (utara)
    expect(isInsideBandarLampung(-5.1136, 105.3067, regionsFixture)).toBe(false);
    // Kalianda / Lampung Selatan (tenggara)
    expect(isInsideBandarLampung(-5.741, 105.595, regionsFixture)).toBe(false);
    // Jakarta
    expect(isInsideBandarLampung(-6.2, 106.8166, regionsFixture)).toBe(false);
    // Koordinat tertukar (lat=105.26, lng=-5.42)
    expect(isInsideBandarLampung(105.261, -5.4292, regionsFixture)).toBe(false);
    // NaN
    expect(isInsideBandarLampung(Number.NaN, 105.261, regionsFixture)).toBe(false);
  });

  it('returns false when boundary data is not loaded (no radius fallback)', () => {
    expect(isInsideBandarLampung(-5.4292, 105.261, null)).toBe(false);
  });
});

describe('Formatting utilities', () => {
  it('formats UTC timestamp to WIB properly', () => {
    expect(formatDateWIB('2026-12-02T07:32:00.000Z', true)).toBe('2 Des 2026, 14:32 WIB');
    expect(formatDateWIB('2026-12-02T07:32:00.000Z', false)).toBe('2 Des 2026');
  });

  it('formats report status labels in Indonesian', () => {
    expect(formatStatusLabel('dilaporkan')).toBe('Dilaporkan');
    expect(formatStatusLabel('diproses')).toBe('Diproses');
    expect(formatStatusLabel('selesai')).toBe('Selesai');
  });
});
