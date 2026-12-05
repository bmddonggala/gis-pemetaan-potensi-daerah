// import useEffect dan useRef dari react
import { useEffect, useRef } from 'react';

// import useMap dari react-leaflet
import { useMap } from 'react-leaflet';

// import leaflet
import L from 'leaflet';

// import leaflet-draw
import 'leaflet-draw';

// type GeometryType sesuai GeoJSON spec
export type GeometryType = 'Point' | 'LineString' | 'Polygon' | 'MultiPolygon';

interface Props {
  value: any | null;
  onChange: (geometry: any | null, map?: L.Map) => void;
  type: GeometryType;         // 'Point' | 'LineString' | 'Polygon' | 'MultiPolygon'
  allowMulti?: boolean;       // true => Multi*, false => single
  autoFit?: 'never' | 'onMount' | 'always';
}

/** ----------------------------
 * Helper kecil & konstanta
 * -----------------------------
 */

// baseline: semua mode gambar dimatikan lalu diaktifkan sesuai "type"
const DRAW_DISABLED_BASE = {
  polygon: false,
  polyline: false,
  marker: false,
  rectangle: false,
  circle: false,
  circlemarker: false,
} as const;

/** Buat opsi draw sesuai "type" yang diminta */
function buildDrawOptions(type: GeometryType) {
  const draw: any = { ...DRAW_DISABLED_BASE };

  if (type === 'Polygon' || type === 'MultiPolygon') {
    draw.polygon = {
      allowIntersection: false,
      showArea: true,
    };
  } else if (type === 'LineString') {
    draw.polyline = {};
  } else {
    // default ke marker untuk Point
    draw.marker = {};
  }
  return draw;
}

/** Bentuk Multi* geometry bila ada >1 feature, tetap mengikuti logika asli */
function toMultiGeometry(
  features: any[],
  type: GeometryType,
  allowMulti: boolean
) {
  // jika tipe-nya MultiPolygon ATAU allowMulti aktif dan jumlah feature > 1
  if ((type === 'MultiPolygon' || allowMulti) && features.length > 1) {
    const coords = features.map((f: any) => f.geometry.coordinates);

    // pertahankan mapping asli untuk LineString, Point, selain itu MultiPolygon
    if (type === 'LineString') {
      return { type: 'MultiLineString', coordinates: coords };
    }
    if (type === 'Point') {
      return { type: 'MultiPoint', coordinates: coords };
    }
    return { type: 'MultiPolygon', coordinates: coords };
  }

  // single feature
  return features[0]?.geometry ?? null;
}

/** Fit viewport ke bounds feature-group (dengan padding 10%) */
function fitToFeatureGroup(map: L.Map, fg: L.FeatureGroup) {
  const bounds = fg.getBounds();
  if (bounds.isValid()) {
    map.fitBounds(bounds.pad(0.1));
    return true;
  }
  return false;
}

export function GeometryEditor({
  value,
  onChange,
  type,
  allowMulti = false,
  autoFit = 'onMount',
}: Props) {
  const map = useMap();

  // FeatureGroup menyimpan layer hasil gambar/edit
  const fgRef = useRef<L.FeatureGroup>(new L.FeatureGroup());
  // Simpan instance kontrol draw agar mudah dihapus saat unmount
  const drawCtlRef = useRef<any>(null);
  // Flag agar autoFit hanya dilakukan sekali saat onMount (bila diminta)
  const fittedRef = useRef(false);

  /** Inisialisasi Draw Control + event listeners */
  useEffect(() => {
    const fg = fgRef.current;
    map.addLayer(fg);

    // siapkan opsi sesuai type
    const draw = buildDrawOptions(type);

    // pasang kontrol leaflet-draw (edit/remove aktif pada featureGroup yg sama)
    drawCtlRef.current = new (L as any).Control.Draw({
      edit: { featureGroup: fg, remove: true },
      draw,
    });
    map.addControl(drawCtlRef.current);

    // util untuk menyusun GeoJSON dari layer di featureGroup
    const updateGeometry = () => {
      const fc: any = fg.toGeoJSON();

      // jika kosong -> kirim null (reset)
      if (!fc.features.length) {
        onChange(null, map);
        return;
      }

      // multi/single mengikuti logika yg sudah ada
      const next = toMultiGeometry(fc.features, type, allowMulti);
      onChange(next, map);
    };

    // saat layer baru dibuat
    const onCreated = (e: any) => {
      const layer = e.layer;
      fg.addLayer(layer);

      // jika tidak multi, pastikan hanya satu layer terakhir yang tersisa
      if (!(type === 'MultiPolygon' || allowMulti)) {
        fg.eachLayer((l: any) => {
          if (l !== layer) fg.removeLayer(l);
        });
      }

      updateGeometry();
    };

    // daftarkan event penting dari leaflet-draw
    const CREATED = (L as any).Draw.Event.CREATED;
    const EDITED = (L as any).Draw.Event.EDITED;
    const DELETED = (L as any).Draw.Event.DELETED;

    map.on(CREATED, onCreated);
    map.on(EDITED, updateGeometry);
    map.on(DELETED, updateGeometry);

    // cleanup saat unmount/prop berubah
    return () => {
      map.off(CREATED, onCreated);
      map.off(EDITED, updateGeometry);
      map.off(DELETED, updateGeometry);
      if (drawCtlRef.current) map.removeControl(drawCtlRef.current);
      map.removeLayer(fg);
    };
  }, [map, type, allowMulti, onChange]);

  /** Sinkronisasi dari prop `value` -> render layer di map + auto fit */
  useEffect(() => {
    const fg = fgRef.current;

    // bersihkan layer lama
    fg.clearLayers();
    if (!value) return;

    try {
      // render geometry dari prop `value`
      const layer = L.geoJSON({
        type: 'Feature',
        properties: {},
        geometry: value,
      } as any);

      layer.eachLayer((l: any) => fg.addLayer(l));

      // tentukan apakah perlu auto-fit
      const shouldFit =
        autoFit === 'always' || (autoFit === 'onMount' && !fittedRef.current);

      if (shouldFit && fitToFeatureGroup(map, fg)) {
        fittedRef.current = true;
      } else if (value.type === 'Point') {
        // fallback untuk Point bila bounds tidak valid
        const [lng, lat] = value.coordinates;
        map.setView([lat, lng], 16);
      }
    } catch {
      // diamkan bila geojson tidak valid
    }
  }, [value, map, autoFit]);

  return null;
}

/** Menampilkan layer panduan (read-only) di atas peta */
export function GuideGeometry({ geometry }: { geometry: any | null }) {
  const map = useMap();

  // style panduan dibuat konstan agar mudah dikenali
  const GUIDE_STYLE = {
    weight: 2,
    color: '#2563eb',
    fillColor: '#93c5fd',
    fillOpacity: 0.15,
  } as const;

  useEffect(() => {
    if (!geometry) return;

    const layer = L.geoJSON(geometry as any, { style: GUIDE_STYLE as any });
    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [geometry, map]);

  return null;
}
