import API from "$lib/API";

const listTerritory = async (filters = {}) => {
    try {
        const response = await API.get('/territory/list', filters);
        console.log("Territory ", response.data)
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing territories:', error);
        throw error;
    }
};

export default listTerritory;
