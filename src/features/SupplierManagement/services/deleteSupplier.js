import API from "$lib/API";


const deleteSupplier = async (id) => {
    try {
        const response = await API.delete(`/supplier/delete/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting supplier:', error);
        throw error;
    }
}

export default deleteSupplier;