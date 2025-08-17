import API from "$lib/API";


const fetchTenants = async () => {
    try {
        const response = await API.get('/tenant/list');
        if (response.success) {
            return response.data;
        }
        else {
            throw new Error(response.message);
        }
    } catch (error) {
        console.error('Error fetching tenants:', error);
        throw error;
    }
};

export default fetchTenants;