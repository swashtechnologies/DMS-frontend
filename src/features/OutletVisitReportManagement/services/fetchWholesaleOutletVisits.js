import API from "$lib/API";

const fetchWholesaleOutletVisits = async (filters = {}) => {
    try {
        const response = await API.get('/report/get-wholesale-outlet-visit-report', filters);
        console.log(response)
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error fetching wholesale outlet visits:', error);
        throw error;
    }

}

export default fetchWholesaleOutletVisits;