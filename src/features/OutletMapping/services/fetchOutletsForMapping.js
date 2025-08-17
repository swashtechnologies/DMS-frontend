import API from "$lib/API";

export const fetchOutletsForMapping = async (filters ={}) => {
    try {
        const response = await API.get('/outlet/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing outlets for mapping:', error);
        throw error;
    }

}