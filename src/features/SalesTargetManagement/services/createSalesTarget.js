import API from "$lib/API";

const createSalesTarget = async (data) => {
    try {
        const response = await API.post("/sales-target/create", data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        throw error;
    }
};

export default createSalesTarget;