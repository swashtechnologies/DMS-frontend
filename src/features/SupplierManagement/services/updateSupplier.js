import API from "$lib/API";

const updateSupplier = async (supplier, excludedFields = ["_id", "__v", "updatedAt", "createdAt"]) => {
    try {
        // Create a new object excluding specified fields
        const filteredSupplier = Object.keys(supplier)
            .filter(key => !excludedFields.includes(key))
            .reduce((obj, key) => {
                obj[key] = supplier[key];
                return obj;
            }, {});

        const response = await API.put(`/supplier/update/${supplier._id}`, filteredSupplier);

        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error updating supplier:', error);
        throw error;
    }
}

export default updateSupplier;
