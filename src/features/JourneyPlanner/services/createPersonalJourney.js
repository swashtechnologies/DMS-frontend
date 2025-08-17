
import API from "$lib/API";

const createPersonalJourney = async (data) => {
    try {
        const response = await API.post('/personal-journey/create', data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error creating personal journey:', error);
        throw error;
    }
}

export default createPersonalJourney;