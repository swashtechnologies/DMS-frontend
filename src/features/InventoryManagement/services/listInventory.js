import API from "$lib/API";

const listInventory = async (filters = {}) => {
    try {
        const response = await API.get('/inventory/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing inventory:', error);
        throw error;
    }
}

export default listInventory;