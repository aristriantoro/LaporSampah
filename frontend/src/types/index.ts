export type UserRole = 'user' | 'admin';

export type ReportStatus = 'dilaporkan' | 'diproses' | 'selesai';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface PublicReport {
  id: number;
  photoUrl: string;
  latitude: number;
  longitude: number;
  locationName: string;
  kecamatan: string;
  kelurahan: string | null;
  description: string;
  status: ReportStatus;
  isVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReport extends PublicReport {
  exactLatitude: number;
  exactLongitude: number;
  reporter: {
    id: string;
    name: string;
    email: string;
  };
  verifiedByName: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminReportCounts {
  all: number;
  dilaporkan: number;
  diproses: number;
  selesai: number;
  unverified: number;
}

export interface GeoPolygonFeature {
  type: 'Feature';
  properties: {
    id: string;
    name: string;
    type: 'city' | 'kecamatan';
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

export interface RegionsResponse {
  city: {
    type: 'FeatureCollection';
    features: GeoPolygonFeature[];
  };
  kecamatan: {
    type: 'FeatureCollection';
    features: GeoPolygonFeature[];
  };
  metadata: {
    source: string;
    edition: string;
    crs: string;
    kecamatanCount: number;
  };
}
