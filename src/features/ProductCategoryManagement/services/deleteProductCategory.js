import API from "$lib/API";

const deleteProductCategory = async (productCategory) => {
    try {
        const response = await API.delete(`/product-category/delete/${productCategory._id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error deleting product category:', error);
        throw error;
    }

}

export default deleteProductCategory;