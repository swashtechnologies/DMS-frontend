import API from "$lib/API";

const listWholesaleSalesTarget = async (filters = {}) => {
    try {
        const response = await API.get("/sales-target/list-wholesale", filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        throw error;
    }
};


export default listWholesaleSalesTarget;