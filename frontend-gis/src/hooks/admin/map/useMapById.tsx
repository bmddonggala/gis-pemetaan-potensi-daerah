// import hook useQuery from react-query
import { useQuery } from '@tanstack/react-query';

//import service Api
import Api from '../../../services/api';

//import type Map
import type { Map } from '../../../types/map';

// import js-cookie
import Cookies from 'js-cookie';

//hook useMapById dengan parameter id dan return type Map
export const useMapById = (id: number) => {

  return useQuery<Map, Error>({

    //query key, disesuaikan dengan ID map untuk caching
    queryKey: ['map', id],

    //query function
    queryFn: async () => {

      //get token from cookies
      const token = Cookies.get('token');

      //request data map berdasarkan ID dari API
      const response = await Api.get(`/api/admin/maps/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      //return data map
      return response.data.data as Map;
    },

  });
};
