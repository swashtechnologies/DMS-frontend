import API from "$lib/API";

const fetchCampaigns = async (filters = {}) => {
    try {
        const response = await API.get('/campaign/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing campaigns:', error);
        throw error;
    }
}

export default fetchCampaigns;