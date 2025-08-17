import API from "$lib/API";

const fetchWholesaleSCAReports = async (filters = {}) => {
    try{
        const response = await API.get("/report/get-wholesale-sales-and-fundamentals-report", filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error fetching SCA reports:', error);
        throw error;
    }
}

export default fetchWholesaleSCAReports;