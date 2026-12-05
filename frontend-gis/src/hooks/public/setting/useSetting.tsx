// import hook useQuery dari @tanstack/react-query
import { useQuery } from '@tanstack/react-query';

// import service API
import Api from '../../../services/api';

// import type
import type { Setting } from '../../../types/setting';

// hook useSetting untuk mengambil data setting
export const useSetting = () => {

    return useQuery<Setting, Error>({

        // query key untuk caching
        queryKey: ['public-setting'],

        // query function
        queryFn: async () => {

            // request data setting public dari API (tanpa token)
            const response = await Api.get(`/api/public/settings`);

            // kembalikan data setting
            return response.data.data as Setting;
        },

    });
};
