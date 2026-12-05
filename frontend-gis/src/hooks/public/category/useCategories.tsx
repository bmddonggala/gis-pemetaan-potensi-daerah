// import hook useQuery from react-query
import { useQuery } from '@tanstack/react-query';

// import service Api
import Api from '../../../services/api';

// import type Category
import type { Category } from '../../../types/category';

// hook useCategories dengan return type yang benar
export const useCategories = () => {
    return useQuery<Category[], Error>({
        // query key untuk caching
        queryKey: ['public-categories'],

        // query function
        queryFn: async () => {

            // get categories from api (public endpoint, no token)
            const response = await Api.get('/api/public/categories');

            // return the entire response data (array Category[])
            return response.data.data;
        },
    });
};
