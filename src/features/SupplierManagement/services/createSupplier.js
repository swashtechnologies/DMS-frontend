import API from "$lib/API";

const createSupplier = async (supplier) => {
    try {
        const response = await API.post('/supplier/create', supplier);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);

    }
    catch (error) {
        console.error('Error creating supplier:', error);
        throw error;

    }
}

export default createSupplier;