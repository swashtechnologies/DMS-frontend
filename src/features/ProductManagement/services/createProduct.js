import API from "$lib/API";

export const createProduct = async (product) => {
    try {
        const response = await API.post("/product/create", product);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error creating product:", error.response?.data || error.message);
        throw error;
    }
};

export default createProduct;