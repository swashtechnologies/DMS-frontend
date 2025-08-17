import API from "$lib/API";

const listProducts = async (filters = {}) => {
    try {
        console.log("Product filters ", filters)
        const response = await API.get('/product/list', filters);
        console.log("Products list ", response)
        if (response.success) {
            return response
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing products:', error);
        throw error;
    }
}

export default listProducts;