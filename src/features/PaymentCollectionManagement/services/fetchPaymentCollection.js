import API from "$lib/API";

const fetchPaymentCollection = async (filters = {}) => {
    try {
        const response = await API.get("/payment-collection/list", filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error listing payment collections:", error);
        throw error;
    }
}

export default fetchPaymentCollection;