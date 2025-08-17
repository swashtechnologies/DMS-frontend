import API from "$lib/API";

const updateProduct = async (productData, excludedFields = ["_id", "__v", "updatedAt", "createdAt"]) => {
    try {
        let formData;
        let productId;

        // Check if productData is already FormData (from productPhoto upload)
        if (productData instanceof FormData) {
            formData = productData;
            productId = productData.get('_id');

            // Remove excluded fields from FormData
            excludedFields.forEach(field => {
                if (formData.has(field)) {
                    formData.delete(field);
                }
            });
        } else {
            // If it's a regular object, create FormData and populate it
            formData = new FormData();
            productId = productData._id;

            // Add all non-excluded fields to FormData
            Object.keys(productData)
                .filter(key => !excludedFields.includes(key))
                .forEach(key => {
                    // Handle special case for attributes which needs to be stringified
                    if (key === 'attributes' && Array.isArray(productData[key])) {
                        formData.append(key, JSON.stringify(productData[key]));
                    }
                    // Handle productPhoto file object
                    else if (key === 'productPhoto' && productData[key] instanceof File) {
                        formData.append('productPhoto', productData[key], productData[key].name);
                    }
                    // Handle regular fields
                    else if (productData[key] !== null && productData[key] !== undefined) {
                        formData.append(key, productData[key]);
                    }
                });
        }

        // Make API request with FormData
        const response = await API.put(`/product/update/${productId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        });

        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
};

export default updateProduct;