// import hook useQuery dari @tanstack/react-query
import { useQuery } from '@tanstack/react-query';

// import service API
import Api from '../../../services/api';

// import type
import type { Setting } from '../../../types/setting';

// import js-cookie
import Cookies from 'js-cookie';

// hook useSetting untuk mengambil data setting
export const useSetting = () => {

    return useQuery<Setting, Error>({

        // query key untuk caching
        queryKey: ['setting'],

        // query function
        queryFn: async () => {

            // ambil token dari cookies
            const token = Cookies.get('token');

            // request data setting dari API (endpoint admin, butuh token)
            const response = await Api.get(`/api/admin/settings`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            // kembalikan data setting
            return response.data.data as Setting;
        },

    });
};
