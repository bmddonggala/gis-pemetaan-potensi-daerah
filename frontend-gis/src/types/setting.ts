// --- Interface Setting
export interface Setting {
  id: number;
  title: string;
  description: string;
  map_center_lat: string;   // simpan sebagai string agar aman saat parsing ke number
  map_center_lng: string;   // simpan sebagai string agar aman saat parsing ke number
  map_zoom: number;         // integer (mis. 0..22)
  village_boundary: string; // GeoJSON dalam string (FE bebas parse/validasi)
  created_at: string;
  updated_at: string;
}

// --- Interface untuk request update Setting (JSON body)
export interface SettingUpdateRequest {
  title: string;
  description: string;
  map_center_lat: string;   // kirim sebagai string, backend yang validasi/konversi
  map_center_lng: string;   // kirim sebagai string, backend yang validasi/konversi
  map_zoom: number;         // contoh: 13, 14, 15
  village_boundary: string; // kirim sebagai string GeoJSON (bukan object)
}
