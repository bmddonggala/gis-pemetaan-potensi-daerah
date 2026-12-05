// import useMutation dari '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';

// import service API
import Api from '../../../services/api';

// import type MapCreateRequest
import type { MapCreateRequest } from '../../../types/map';

// import js-cookie
import Cookies from 'js-cookie';

// custom hook untuk create map
export const useMapCreate = () => {
  return useMutation({
    // mutation function untuk create map
    mutationFn: async (data: MapCreateRequest) => {
      // ambil token dari cookies
      const token = Cookies.get('token');

      // Buat FormData
      const formData = new FormData();

      // file image (opsional)
      if (data.image) {
        formData.append('image', data.image as File);
      }

      // field wajib
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('address', data.address);
      formData.append('latitude', data.latitude);     // kirim string sesuai backend
      formData.append('longitude', data.longitude);   // kirim string sesuai backend
      formData.append('category_id', String(data.category_id));

      // field opsional
      if (data.geometry) {
        // kirim sebagai JSON string (sesuai tipe kamu)
        formData.append('geometry', data.geometry);
      }
      if (data.status) {
        formData.append('status', data.status); // 'active' | 'inactive'
      }

      // kirim request POST ke endpoint pembuatan map
      const response = await Api.post('/api/admin/maps', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      // kembalikan data response
      return response.data;
    },
  });
};
