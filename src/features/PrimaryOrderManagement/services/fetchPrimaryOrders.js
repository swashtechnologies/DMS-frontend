import API from "$lib/API";

const fetchPrimaryOrders = async (filters = {}) => {
    try {
        const response = await API.get("/primary-order/list", filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error listing primary orders:", error);
        throw error;
    }
};

export default fetchPrimaryOrders;