//import React from 'react';
import React, { useEffect, useMemo, useState, type FormEvent } from 'react';

// import icons
import { SaveAll, MoveLeft } from 'lucide-react';

// import layout 
import AppLayout from '../../../layouts/AppLayout'

//import useNavigate dari react-router
import { useNavigate } from 'react-router';

//import hook create map
import { useMapCreate } from '../../../hooks/admin/map/useMapCreate';

// import categories hook (untuk dropdown)
import { useCategoriesAll } from '../../../hooks/admin/category/useCategoriesAll';

// Custom hooks untuk map
import { useMapConfiguration } from '../../../hooks/admin/map/useMapConfiguration';

//import geojson parser
import { toGeometryOrNull } from '../../../utils/geojson';

// import hook setting (untuk default map config)
import { useSetting } from '../../../hooks/admin/setting/useSetting';

// Map components
import { MapWithGeometryEditor } from '../../../components/Admin/Map/MapWithGeometryEditor';

// import toast dari react-hot-toast
import { toast } from 'react-hot-toast';

//interface for validation errors
interface ValidationErrors {
  [key: string]: string;
}

// Feature types untuk dropdown
type FeatureType = 'Point' | 'Polygon' | 'LineString' | 'MultiPolygon';

const MapCreate: React.FC = () => {

  //title
  document.title = "Create Map - GIS Kab.Donggala";

  //hook useNavigate
  const navigate = useNavigate();

  //state untuk menyimpan data map (non-peta)
  const [image, setImage] = useState<File | null>(null);
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [address, setAddress] = useState<string>('');          // textarea
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // dropdown tambahan: TYPE geometry/map
  const [featureType, setFeatureType] = useState<FeatureType>('Point');

  // categories
  const [categoryId, setCategoryId] = useState<number>(0);

  //state untuk menyimpan error validasi
  const [errors, setErrors] = useState<ValidationErrors>({});

  // Map configuration menggunakan custom hook (single source of truth)
  const {
    mapCenterLat,
    mapCenterLng,
    geometry,
    mapRef,
    setMapCenterLat,
    setMapCenterLng,
    setGeometry,
    handleUseCurrentView,
    handleResetGeometry,
    getMapCenter
  } = useMapConfiguration();

  // Inisialisasi useMapCreate hook
  const { mutate, isPending } = useMapCreate();

  // Ambil semua categories untuk dropdown
  const { data: categories, isLoading: catLoading, isError: catError } = useCategoriesAll();

  // Ambil setting ID 1 untuk default map config & guide polygon
  const { data: setting } = useSetting();

  // allowMulti otomatis true jika MultiPolygon, else false
  const allowMulti = featureType === 'MultiPolygon';

  // Default kategori saat data ready
  useEffect(() => {
    if (!catLoading && !catError && Array.isArray(categories) && categories.length > 0) {
      setCategoryId((prev) => prev || Number(categories[0]?.id) || 0);
    }
  }, [catLoading, catError, categories]);

  // Reset geometry saat ganti featureType (paling aman)
  useEffect(() => {
    setGeometry('');
  }, [featureType, setGeometry]);

  //function untuk handle submit form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    mutate({
      image,
      name,
      description,
      address,
      // kirim lat/lng dari hook agar konsisten
      latitude: mapCenterLat,
      longitude: mapCenterLng,
      geometry: geometry ? geometry : undefined,
      status,
      category_id: Number(categoryId),
    }, {
      onSuccess: () => {

        //redirect ke halaman maps index
        navigate('/admin/maps');

        //tampilkan toast success
        toast.success('Map created successfully!', {
          position: 'top-right',
          duration: 3000,
        });

      },
      onError: (error: any) => {

        //set validation errors
        setErrors(error?.response?.data?.errors || {});
      }
    });
  }

  // Handler perubahan geometry dari map editor
  const handleGeometryChange = (g: any | null) => {
    if (!g) {
      setGeometry('');
      return;
    }
    // Simpan sebagai JSON string
    setGeometry(JSON.stringify(g));

    // Jika tipe Point, sinkronkan lat/lng ke form (pakai state hook)
    if (g?.type === 'Point' && Array.isArray(g.coordinates)) {
      const [lng, lat] = g.coordinates;
      setMapCenterLat(lat.toFixed(5));
      setMapCenterLng(lng.toFixed(5));
    }
  };

  // Center map dari hook
  const mapCenter = getMapCenter();
  // Geometry untuk editor (object dari string)
  const userGeometryObj = useMemo(() => toGeometryOrNull(geometry), [geometry]);

  // Guide geometry = object untuk MapWithGeometryEditor (baca dari setting village_boundary)
  const guideGeometry = useMemo(() => {
    const vb = setting?.village_boundary;
    return toGeometryOrNull(typeof vb === 'string' ? vb : (vb ? JSON.stringify(vb) : ''));
  }, [setting]);

  return (
    <AppLayout>
      <div className="px-4 py-3 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Create Map</h1>
            <p className="text-sm text-gray-500 mt-1 italic">
              Form to create a new map record (Point / LineString / Polygon / MultiPolygon).
            </p>
          </div>
        </div>

        {/* ====== NEW LAYOUT: form kiri, map kanan ====== */}
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* LEFT: FORM CARD */}
          <div className="bg-white rounded-xl shadow">
            <form onSubmit={handleSubmit} className="p-6 space-y-5">

              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                <input
                  type="file"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                  placeholder="image.png"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errors.Image && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                  <span className="block sm:inline">{errors.Image}</span>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter map name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errors.Name && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                  <span className="block sm:inline">{errors.Name}</span>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter map description"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errors.Description && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                  <span className="block sm:inline">{errors.Description}</span>
                </div>
              )}

              {/* Address (textarea) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter address / location"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errors.Address && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                  <span className="block sm:inline">{errors.Address}</span>
                </div>
              )}

              {/* Category & Type berdampingan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={categoryId || ''}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={catLoading || catError}
                  >
                    {catLoading && <option value="">Loading categories...</option>}
                    {catError && <option value="">Failed to load categories</option>}
                    {!catLoading && !catError && (
                      <>
                        <option value="" disabled>Pilih kategori</option>
                        {Array.isArray(categories) && categories.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </>
                    )}
                  </select>
                  {errors.CategoryId && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                      <span className="block sm:inline">{errors.CategoryId}</span>
                    </div>
                  )}
                </div>

                {/* Type geometry/map */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={featureType}
                    onChange={(e) => setFeatureType(e.target.value as FeatureType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Point">Point</option>
                    <option value="Polygon">Polygon</option>
                    <option value="LineString">LineString</option>
                    <option value="MultiPolygon">MultiPolygon</option>
                  </select>
                </div>
              </div>

              {/* Map center pakai hook */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Latitude</label>
                  <input
                    type="text"
                    value={mapCenterLat}
                    onChange={(e) => setMapCenterLat(e.target.value)}
                    placeholder="-7.59167"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.Latitude && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                      <span className="block sm:inline">{errors.Latitude}</span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Longitude</label>
                  <input
                    type="text"
                    value={mapCenterLng}
                    onChange={(e) => setMapCenterLng(e.target.value)}
                    placeholder="112.25833"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.Longitude && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                      <span className="block sm:inline">{errors.Longitude}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              {errors.Status && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 -mt-2 rounded-xl" role="alert">
                  <span className="block sm:inline">{errors.Status}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-start pt-2">
                <button
                  type="button"
                  className="px-4 py-2 flex items-center bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors duration-200 mr-2"
                  onClick={() => window.history.back()}
                >
                  <MoveLeft className="mr-2" size={18} />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 flex items-center bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
                >
                  <SaveAll className="mr-2" size={18} />
                  {isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: MAP CARD (sticky) */}
          <div className="relative">
            <div className="sticky top-28">
              <div className="bg-white rounded-xl shadow p-4">
                {/* Tools */}
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => handleUseCurrentView()}
                    className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 hover:bg-slate-50"
                  >
                    Use Current View
                  </button>
                  <button
                    type="button"
                    onClick={handleResetGeometry}
                    className="px-3 py-1.5 text-sm rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50"
                  >
                    Reset Geometry
                  </button>
                </div>

                {/* Map */}
                <MapWithGeometryEditor
                  center={mapCenter}
                  zoom={setting?.map_zoom || 16}
                  geometry={userGeometryObj}
                  featureType={featureType}
                  allowMulti={allowMulti}
                  autoFit="always"
                  onGeometryChange={handleGeometryChange}
                  mapRef={mapRef}
                  guideGeometry={guideGeometry}
                />

                {/* Raw Geometry (GeoJSON) */}
                <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">Raw Geometry (GeoJSON)</label>
                <textarea
                  value={geometry}
                  onChange={(e) => setGeometry(e.target.value)}
                  placeholder='{"type":"Point","coordinates":[112.25,-7.59]}'
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.Geometry && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mt-2 rounded-xl" role="alert">
                    <span className="block sm:inline">{errors.Geometry}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* ====== /NEW LAYOUT ====== */}
      </div>
    </AppLayout>
  )
}

export default MapCreate;
