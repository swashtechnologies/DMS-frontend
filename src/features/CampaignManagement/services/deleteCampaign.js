import API from "$lib/API";

const deleteCampaign = async (id) => {
    try {
        const response = await API.delete(`/campaign/delete/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error deleting campaign:", error.response?.data || error.message);
        throw error;
    }
}

export default deleteCampaign