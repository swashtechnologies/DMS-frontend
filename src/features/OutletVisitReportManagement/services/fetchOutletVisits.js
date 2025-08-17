import API from "$lib/API";

const fetchOutletVisits = async (filters = {}) => {
    try {
        const response = await API.get('/report/get-outlet-visit-report', filters);
        console.log(response)
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error fetching outlet visits:', error);
        throw error;
    }

}

export default fetchOutletVisits;