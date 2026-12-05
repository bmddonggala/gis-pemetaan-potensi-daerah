// import useState & useRef dari react
import { useState, useRef } from 'react';

// import tipe Map dari leaflet
import type { Map as LeafletMap } from 'leaflet';

// constanta default center & zoom
export const DEFAULT_CENTER: [number, number] = [-7.546839, 112.23307];
export const DEFAULT_ZOOM = 12;

// hook untuk konfigurasi peta (center, zoom, geometry)
export function useMapConfiguration(initialConfig?: {
  centerLat?: string;
  centerLng?: string;
  zoom?: number;
  geometry?: string;
}) {
  // center & zoom
  const [mapCenterLat, setMapCenterLat] = useState<string>(initialConfig?.centerLat || '');
  const [mapCenterLng, setMapCenterLng] = useState<string>(initialConfig?.centerLng || '');
  const [mapZoom, setMapZoom] = useState<number>(initialConfig?.zoom || DEFAULT_ZOOM);

  // geometry (JSON string). Tetap baca villageBoundary jika masih dipakai di caller lama.
  const [geometry, setGeometry] = useState<string>(
    initialConfig?.geometry ?? ''
  );

  // map instance ref
  const mapRef = useRef<LeafletMap | null>(null);

  // ambil view saat ini dari map (center + zoom) → isi ke state
  const handleUseCurrentView = (map: LeafletMap | null = mapRef.current) => {
    if (!map) return;
    const center = map.getCenter();
    const zoom = map.getZoom();
    setMapCenterLat(center.lat.toFixed(5));
    setMapCenterLng(center.lng.toFixed(5));
    setMapZoom(zoom);
  };

  // reset geometry ke kosong
  const handleResetGeometry = () => {
    setGeometry('');
  };

  // kalkulasi center tuple siap pakai ke <MapContainer />
  const getMapCenter = (): [number, number] => {
    const lat = mapCenterLat.trim() === '' ? NaN : parseFloat(mapCenterLat);
    const lng = mapCenterLng.trim() === '' ? NaN : parseFloat(mapCenterLng);
    return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : DEFAULT_CENTER;
  };

  // reset semua ke initialConfig
  const resetAll = () => {
    setMapCenterLat(initialConfig?.centerLat || '');
    setMapCenterLng(initialConfig?.centerLng || '');
    setMapZoom(initialConfig?.zoom || DEFAULT_ZOOM);
    setGeometry(initialConfig?.geometry || '');
  };

  return {
    // state
    mapCenterLat,
    mapCenterLng,
    mapZoom,
    geometry,
    mapRef,

    // setters
    setMapCenterLat,
    setMapCenterLng,
    setMapZoom,
    setGeometry,

    // actions
    handleUseCurrentView,
    handleResetGeometry,
    getMapCenter,

    // helper
    resetAll,
  };
}
