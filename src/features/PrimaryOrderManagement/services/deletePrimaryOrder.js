import API from "$lib/API";


const deletePrimaryOrder = async (id) => {
    try {
        const response = await API.delete(`/primary-order/delete/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error deleting primary order:", error);
        throw error;
    }
}

export default deletePrimaryOrder;