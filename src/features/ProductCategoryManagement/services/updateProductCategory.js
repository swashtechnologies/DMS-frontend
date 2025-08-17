import API from "$lib/API";

const updateProductCategory = async (productCategory, excludedFields = ["_id", "__v", "updatedAt", "createdAt", "code"]) => {
    try {
        const filteredData = Object.fromEntries(
            Object.entries(productCategory).filter(([key]) => !excludedFields.includes(key))
        )
        const response = await API.put(`/product-category/update/${productCategory._id}`, filteredData);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error updating product category:", error);
        throw error;
    }
};

export default updateProductCategory;