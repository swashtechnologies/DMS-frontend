import API from "$lib/API";


const deleteProduct = async (product) => {
    try {
        const response = await API.delete(`/product/delete/${product._id}`);
        console.log(response)
        if (response.success) {

            return response.data;
        }
        else {
            throw new Error(response.message);
        }
    }
    catch (error) {
        console.error('Error deleting product:', error);
        throw error;
    }
}

export default deleteProduct;