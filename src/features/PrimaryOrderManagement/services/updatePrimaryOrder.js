import API from "$lib/API";



const updatePrimaryOrder = async (id, data = {}) => {
    try {
        const response = await API.put(`/primary-order/update/${id}`, data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error updating primary order:", error);
        throw error;
    }
}

export default updatePrimaryOrder;