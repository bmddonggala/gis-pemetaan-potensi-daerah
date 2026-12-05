// import useMutation dari '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';

// import service API
import Api from '../../../services/api';

//import type setting update request
import type { SettingUpdateRequest } from '../../../types/setting';

// import js-cookie
import Cookies from 'js-cookie';

// Hook untuk update setting
export const useSettingUpdate = () => {
    return useMutation({
        // Mutation function untuk update permission
        mutationFn: async (data: SettingUpdateRequest) => {
            // Ambil token dari cookies
            const token = Cookies.get('token');

            // Kirim request update ke API
            const response = await Api.put(`/api/admin/settings`, data, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            // Kembalikan data response
            return response.data;
        }
    });
};
