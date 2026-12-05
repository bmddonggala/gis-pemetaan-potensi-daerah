// import useMutation dari '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';

// import service API
import Api from '../../../services/api';

// import type
import type { MapUpdateRequest } from '../../../types/map';

// import js-cookie
import Cookies from 'js-cookie';

// Hook untuk update map
export const useMapUpdate = () => {
  return useMutation({
    // Mutation function untuk update map
    mutationFn: async (data: MapUpdateRequest) => {
      // Ambil token dari cookies
      const token = Cookies.get('token');

      // Buat FormData
      const formData = new FormData();
      // image opsional: hanya kirim jika ada file baru
      if (data.image) {
        formData.append('image', data.image as File);
      }
      // field wajib
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('address', data.address);
      formData.append('latitude', data.latitude);     // string (sesuai backend)
      formData.append('longitude', data.longitude);   // string (sesuai backend)
      formData.append('category_id', String(data.category_id));

      // field opsional
      if (typeof data.geometry !== 'undefined' && data.geometry !== null) {
        formData.append('geometry', data.geometry);   // JSON string (GeoJSON)
      }
      if (typeof data.status !== 'undefined' && data.status !== null) {
        formData.append('status', data.status);       // 'active' | 'inactive'
      }

      // Kirim request update ke API
      const response = await Api.put(`/api/admin/maps/${data.id}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      // Kembalikan data response
      return response.data;
    }
  });
};
