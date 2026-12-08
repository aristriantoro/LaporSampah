import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Circle,
  GeoJSON,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Link } from 'react-router-dom';
import { AdminReport, PublicReport, RegionsResponse, ReportStatus } from '../types';
import { formatDateWIB, formatStatusLabel } from '../utils/format';
import { BANDAR_LAMPUNG_CENTER } from '../utils/geo';
import { StatusBadge, VerificationBadge } from './StatusBadge';

function createReportMarkerIcon(status: ReportStatus, isVerified: boolean, isSelected = false): L.DivIcon {
  const size = isSelected ? 40 : 36;
  let bgClass = 'bg-orange-accent text-on-primary';
  let iconName = 'flag';

  if (status === 'diproses') {
    bgClass = 'bg-primary text-on-primary';
    iconName = 'autorenew';
  } else if (status === 'selesai') {
    bgClass = 'bg-success text-on-success';
    iconName = 'check';
  }

  const classes = isVerified
    ? `${bgClass} border-2 border-surface shadow-md`
    : 'bg-surface text-on-surface-variant border-2 border-dashed border-outline shadow-md';

  const displayIcon = isVerified ? iconName : 'schedule';
  const ringClass = isSelected ? 'ring-[3px] ring-primary/30' : '';

  return L.divIcon({
    className: 'laporsampah-marker-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div class="w-full h-full rounded-full flex items-center justify-center ${classes} ${ringClass}"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">${displayIcon}</span></div>`,
  });
}

function createPickerIcon(isInside: boolean): L.DivIcon {
  const color = isInside ? '#EF6C00' : '#C62828';
  return L.divIcon({
    className: 'laporsampah-marker-wrapper',
    iconSize: [38, 38],
    iconAnchor: [19, 36],
    html: `<span class="material-symbols-outlined icon-filled" style="font-size:38px;color:${color};filter:drop-shadow(0 2px 4px rgba(18,38,58,0.35));" aria-hidden="true">location_on</span>`,
  });
}

function MapAutoFit({
  regions,
  focusCoord,
}: {
  regions: RegionsResponse | null;
  focusCoord?: [number, number] | null;
}) {
  const map = useMap();
  const fittedRef = useRef(false);

  useEffect(() => {
    if (focusCoord) {
      map.setView(focusCoord, Math.max(map.getZoom(), 15), { animate: true });
      return;
    }
    if (!fittedRef.current && regions && regions.city.features.length > 0) {
      try {
        const layer = L.geoJSON(regions.city as unknown as GeoJSON.GeoJsonObject);
        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [20, 20] });
          fittedRef.current = true;
        }
      } catch {
        // fallback ke center default
      }
    }
  }, [map, regions, focusCoord]);

  return null;
}

function PickerClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface LeafletMapBaseProps {
  regions: RegionsResponse | null;
  heightClass?: string;
  ariaLabel: string;
}

interface PickerMapProps extends LeafletMapBaseProps {
  mode: 'picker';
  selectedLat: number | null;
  selectedLng: number | null;
  isInside: boolean;
  gpsAccuracyMeters?: number | null;
  onSelectLocation: (lat: number, lng: number) => void;
}

interface PublicMapProps extends LeafletMapBaseProps {
  mode: 'public';
  reports: PublicReport[];
  showLegend?: boolean;
}

interface DetailMapProps extends LeafletMapBaseProps {
  mode: 'detail';
  report: PublicReport;
  exactCoords?: { lat: number; lng: number };
}

interface AdminMapProps extends LeafletMapBaseProps {
  mode: 'admin';
  reports: AdminReport[];
  showLegend?: boolean;
}

export type LeafletMapProps = PickerMapProps | PublicMapProps | DetailMapProps | AdminMapProps;

export function LeafletMap(props: LeafletMapProps) {
  const { regions, heightClass = 'h-[420px]', ariaLabel } = props;
  const [tileError, setTileError] = useState(false);
  const [tileVersion, setTileVersion] = useState(0);

  const cityStyle = useMemo<L.PathOptions>(
    () => ({
      color: '#1565C0',
      weight: 2.5,
      fillColor: '#1565C0',
      fillOpacity: 0.08,
    }),
    []
  );

  const focusCoord = useMemo<[number, number] | null>(() => {
    if (props.mode === 'picker' && props.selectedLat !== null && props.selectedLng !== null) {
      return [props.selectedLat, props.selectedLng];
    }
    if (props.mode === 'detail') {
      if (props.exactCoords) return [props.exactCoords.lat, props.exactCoords.lng];
      return [props.report.latitude, props.report.longitude];
    }
    return null;
  }, [props]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-lg overflow-hidden border border-outline-variant bg-[#EEF3F8]`}
      role="region"
      aria-label={ariaLabel}
    >
      <MapContainer
        center={focusCoord || BANDAR_LAMPUNG_CENTER}
        zoom={focusCoord ? 15 : 12}
        className="w-full h-full"
        scrollWheelZoom
      >
        <TileLayer
          key={tileVersion}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => setTileError(true),
            tileload: () => setTileError(false),
          }}
        />

        {regions && regions.city.features.length > 0 && (
          <GeoJSON
            data={regions.city as unknown as GeoJSON.GeoJsonObject}
            style={cityStyle}
          />
        )}

        <MapAutoFit regions={regions} focusCoord={focusCoord} />

        {props.mode === 'picker' && (
          <>
            <PickerClickHandler onPick={props.onSelectLocation} />
            {props.selectedLat !== null && props.selectedLng !== null && (
              <>
                {props.gpsAccuracyMeters && props.gpsAccuracyMeters > 0 && (
                  <Circle
                    center={[props.selectedLat, props.selectedLng]}
                    radius={props.gpsAccuracyMeters}
                    pathOptions={
                      props.gpsAccuracyMeters > 100
                        ? {
                            color: '#EF6C00',
                            weight: 2,
                            dashArray: '4 3',
                            fillColor: '#EF6C00',
                            fillOpacity: 0.14,
                          }
                        : {
                            color: '#1565C0',
                            weight: 1.5,
                            fillColor: '#1565C0',
                            fillOpacity: 0.14,
                          }
                    }
                  />
                )}
                <Marker
                  position={[props.selectedLat, props.selectedLng]}
                  draggable
                  icon={createPickerIcon(props.isInside)}
                  eventHandlers={{
                    dragend: (e) => {
                      const pos = e.target.getLatLng();
                      props.onSelectLocation(pos.lat, pos.lng);
                    },
                  }}
                />
              </>
            )}
          </>
        )}

        {props.mode === 'detail' && (
          <Marker
            position={
              props.exactCoords
                ? [props.exactCoords.lat, props.exactCoords.lng]
                : [props.report.latitude, props.report.longitude]
            }
            icon={createReportMarkerIcon(props.report.status, props.report.isVerified, true)}
          />
        )}

        {props.mode === 'public' &&
          props.reports.map((report) => (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={createReportMarkerIcon(report.status, true)}
              title={`Titik laporan ${formatStatusLabel(report.status)} di ${report.kecamatan}`}
            >
              <Popup minWidth={240} maxWidth={290}>
                <div className="flex flex-col gap-gutter-sm font-body text-on-surface">
                  <img
                    src={report.photoUrl}
                    alt={report.description}
                    className="w-full h-32 object-cover rounded-sm bg-neutral-container"
                  />
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <StatusBadge status={report.status} compact />
                    <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                      {formatDateWIB(report.createdAt)}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface line-clamp-2 m-0">
                    {report.description}
                  </p>
                  <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                    <span className="font-label text-label-md text-on-surface-variant">
                      {report.kecamatan}
                    </span>
                    <Link
                      to={`/reports/${report.id}`}
                      className="font-label text-label-md text-primary font-semibold hover:underline"
                    >
                      Lihat Detail
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        {props.mode === 'admin' &&
          props.reports.map((report) => (
            <Marker
              key={report.id}
              position={[report.exactLatitude, report.exactLongitude]}
              icon={createReportMarkerIcon(report.status, report.isVerified)}
              title={`Laporan #${report.id} (${formatStatusLabel(report.status)}) di ${report.kecamatan}`}
            >
              <Popup minWidth={250} maxWidth={300}>
                <div className="flex flex-col gap-gutter-sm font-body text-on-surface">
                  <img
                    src={report.photoUrl}
                    alt={report.description}
                    className="w-full h-32 object-cover rounded-sm bg-neutral-container"
                  />
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <StatusBadge status={report.status} compact />
                    <VerificationBadge isVerified={report.isVerified} compact />
                  </div>
                  <p className="font-body text-body-md text-on-surface line-clamp-2 m-0">
                    {report.description}
                  </p>
                  <div className="font-mono text-label-md text-on-surface-variant">
                    #{report.id} • {report.exactLatitude.toFixed(5)}, {report.exactLongitude.toFixed(5)}
                  </div>
                  <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                    <span className="font-label text-label-md text-on-surface-variant">
                      {report.kecamatan}
                    </span>
                    <Link
                      to={`/admin/reports/${report.id}`}
                      className="font-label text-label-md text-primary font-semibold hover:underline"
                    >
                      Buka Detail
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {(props.mode === 'public' || props.mode === 'admin') && props.showLegend !== false && (
        <div className="absolute bottom-3 left-3 z-[400] max-w-[calc(100%-24px)] bg-surface/95 backdrop-blur-md border border-outline-variant rounded-lg px-3 py-2.5 shadow-card flex flex-col gap-1.5">
          <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
            {props.mode === 'admin' ? 'Legenda Marker' : 'Status Laporan'}
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-label-md text-on-surface">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-accent inline-block" />
              Dilaporkan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
              Diproses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" />
              Selesai
            </span>
            {props.mode === 'admin' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-outline bg-surface inline-block" />
                Belum diverifikasi
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-primary">
              <span className="w-3 h-2 border-2 border-primary bg-primary/10 inline-block rounded-[2px]" />
              Batas Kota
            </span>
          </div>
        </div>
      )}

      {tileError && (
        <div
          role="alert"
          className="absolute bottom-gutter-lg left-gutter-md right-gutter-md z-[400] bg-surface border border-error rounded-md p-gutter-md shadow-md flex items-center justify-between gap-gutter-md"
        >
          <span className="font-body text-body-md text-error font-medium">
            Peta latar gagal dimuat. Periksa koneksi internet Anda.
          </span>
          <button
            type="button"
            onClick={() => {
              setTileError(false);
              setTileVersion((v) => v + 1);
            }}
            className="h-[36px] px-gutter-md rounded-md bg-primary text-on-primary font-label text-label-md font-semibold shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}
