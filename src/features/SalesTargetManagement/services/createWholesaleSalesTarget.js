import API from "$lib/API";

const createWholesaleSalesTarget = async (data) => {
    try {
        const response = await API.post("/sales-target/create-wholesale", data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        throw error;
    }
};

export default createWholesaleSalesTarget;