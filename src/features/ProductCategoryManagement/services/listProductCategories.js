import API from "$lib/API";


const listProductCategories = async (filters = {}) => {
    try {
        const response = await API.get('/product-category/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing product categories:', error);
        throw error;
    }
};

export default listProductCategories;