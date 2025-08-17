import API from "$lib/API";


const createTerritory = async (data) => {
    try {
        const response = await API.post('/territory/create', data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error creating territory:', error);
        throw error;
    }
}

export default createTerritory; 