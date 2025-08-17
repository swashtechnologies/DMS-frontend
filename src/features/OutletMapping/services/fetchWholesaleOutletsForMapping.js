import API from "$lib/API";

export const fetchWholesaleOutletsForMapping = async (filters ={}) => {
    try {
        const response = await API.get('/outlet/list-wholesale-outlets', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing outlets for mapping:', error);
        throw error;
    }

}