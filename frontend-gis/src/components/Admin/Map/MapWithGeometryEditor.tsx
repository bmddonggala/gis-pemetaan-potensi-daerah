// import React hooks
import { useEffect } from 'react';

// import MapContainer, TileLayer, useMap dari react-leaflet
import { MapContainer, TileLayer, useMap } from 'react-leaflet';

// import component GeometryEditor (editor gambar geometri) dan RecenterOnProps (recenter map saat props berubah)
import { GeometryEditor } from './GeometryEditor';
import { RecenterOnProps } from './RecenterOnProps';

// import type Map dari leaflet
import type { Map as LeafletMap } from 'leaflet';

// import leaflet core
import L from 'leaflet';

// import stylesheet bawaan leaflet & leaflet-draw
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

/** Hitung bounds dari GeoJSON Geometry / Feature / FeatureCollection */
function boundsFromGeometry(g: any | null): L.LatLngBounds | null {
  if (!g) return null;
  try {
    const layer = L.geoJSON(
      g.type ? ({ type: 'Feature', geometry: g } as any) : (g as any)
    );
    const b = layer.getBounds();
    return b.isValid() ? b : null;
  } catch {
    return null;
  }
}

/** AutoFit akan memanggil fitBounds ke union(bounds(geometry), bounds(guideGeometry)) */
function AutoFit({
  geometry,
  guideGeometry,
  mode,
}: {
  geometry: any | null;
  guideGeometry: any | null;
  mode: 'never' | 'onMount' | 'always';
}) {
  const map = useMap();

  // SEKALI saat mount
  useEffect(() => {
    if (mode !== 'onMount') return;
    const b1 = boundsFromGeometry(geometry);
    const b2 = boundsFromGeometry(guideGeometry);
    const union = b1 && b2 ? b1.extend(b2) : b1 ?? b2;
    if (union) map.fitBounds(union.pad(0.1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tiap props berubah (mode 'always')
  useEffect(() => {
    if (mode !== 'always') return;
    const b1 = boundsFromGeometry(geometry);
    const b2 = boundsFromGeometry(guideGeometry);
    const union = b1 && b2 ? b1.extend(b2) : b1 ?? b2;
    if (union) map.fitBounds(union.pad(0.1));
  }, [geometry, guideGeometry, mode, map]);

  return null;
}

// Layer non-editable untuk batas panduan
function GuideGeometry({
  geometry,
  style,
}: {
  geometry: any | null;
  style?: L.PathOptions;
}) {
  const map = useMap();

  useEffect(() => {
    if (!geometry) return;

    const layer = L.geoJSON(geometry as any, {
      style: {
        color: '#2563eb',
        weight: 2,
        fillColor: '#93c5fd',
        fillOpacity: 0.15,
        ...style,
      },
    });

    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [geometry, style, map]);

  return null;
}

interface MapWithGeometryEditorProps {
  center: [number, number];
  zoom: number;
  geometry: any | null;
  featureType: 'Point' | 'Polygon' | 'LineString' | 'MultiPolygon';
  allowMulti: boolean;
  autoFit?: 'never' | 'onMount' | 'always';
  onGeometryChange: (geometry: any | null) => void;
  mapRef?: React.RefObject<LeafletMap | null>;
  className?: string;
  height?: string;

  guideGeometry?: any | null;
  guideStyle?: L.PathOptions;

  /** paksa remount MapContainer */
  containerKey?: string | number;
}

export function MapWithGeometryEditor({
  center,
  zoom,
  geometry,
  featureType,
  allowMulti,
  autoFit = 'never',
  onGeometryChange,
  mapRef,
  className = "",
  height = "500px",
  guideGeometry,
  guideStyle,
  containerKey, // NEW
}: MapWithGeometryEditorProps) {

  return (
    <div className={`overflow-hidden rounded-lg border border-gray-200 ${className}`} style={{ height }}>
      <MapContainer
        key={containerKey ?? 'map-default'}
        ref={mapRef}
        center={center}
        zoom={zoom}
        className="h-full w-full"
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterOnProps center={center} zoom={zoom} />

        {guideGeometry && <GuideGeometry geometry={guideGeometry} style={guideStyle} />}

        <GeometryEditor
          value={geometry}
          onChange={onGeometryChange}
          type={featureType}
          allowMulti={allowMulti}
          autoFit={autoFit}
        />

        {/* Selalu taruh AutoFit paling akhir agar mempertimbangkan semua layer */}
        <AutoFit geometry={geometry} guideGeometry={guideGeometry} mode={autoFit} />
      </MapContainer>
    </div>
  );
}
