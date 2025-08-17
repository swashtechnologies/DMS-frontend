import API from "$lib/API";

const deletePersonalJourney = async (id) => {
    try {
        const response = await API.delete(`/personal-journey/delete/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting personal journey:', error);
        throw error;
    }
}

export default deletePersonalJourney;