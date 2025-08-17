import API from "$lib/API";

const fetchFilteredPersonalJourney = async (filters = {}) => {
    try {
        const response = await API.get('/personal-journey/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error listing personal journeys:', error);
        throw error;
    }
}

export default fetchFilteredPersonalJourney;