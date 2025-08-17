import API from "$lib/API";

const deleteTerritory = async (territory) => {
    try {
        const response = await API.delete(`/territory/delete/${territory._id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error deleting territory:', error);
        throw error;
    }
};

export default deleteTerritory;