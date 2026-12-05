// import hook useQuery from react-query
import { useQuery } from '@tanstack/react-query';

// import service Api
import Api from '../../../services/api';

// import type Map
import type { MapsResponse } from '../../../types/map';

// import type
import type { Params } from '../../../types/params'

// import js-cookie
import Cookies from 'js-cookie';

// hook useMaps dengan return type yang benar
export const useMaps = ({ page, search }: Params) => {
    return useQuery<MapsResponse, Error>({
        // query key yang mencakup parameter untuk caching yang benar
        queryKey: ['maps', page, search],

        // query function
        queryFn: async () => {
            // get token from cookies
            const token = Cookies.get('token');

            // get categories from api
            const response = await Api.get(`/api/admin/maps?page=${page}&search=${search}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            
            // return the entire response data (not just data.data)
            return response.data.data;
        },
    });
};
