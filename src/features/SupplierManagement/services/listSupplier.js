import API from "$lib/API";

export const listSupplier = async (filters) => {
    try {
        console.log("Supplier filters ", filters)
        const response = await API.get('/supplier/list', filters);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing suppliers:', error);
        throw error;
    }
}

export default listSupplier;