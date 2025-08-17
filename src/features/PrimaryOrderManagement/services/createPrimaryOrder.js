import API from "$lib/API";

const createPrimaryOrder = async (data = {}) => {
    try {
        const response = await API.post("/primary-order/create", data);
        if(response.success){
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error creating primary order:", error);
        throw error;
    }
};

export default createPrimaryOrder;
