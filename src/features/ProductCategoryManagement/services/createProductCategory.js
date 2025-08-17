import API from "$lib/API";

const createProductCategory = async (data) => {
    try {
        const response = await API.post('/product-category/create', data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);

    }
    catch (error) {
        console.error('Error creating product category:', error);
        throw error;

    }
}

export default createProductCategory;