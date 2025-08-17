import API from "$lib/API";

const createCampaign = async (data) => {
    try {
        const response = await API.post("/campaign/create", data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error creating campaign:", error.response?.data || error.message);
        throw error;
    }
};


export default createCampaign;