import API from "$lib/API";


const rejectWholesaleOrder = async (orderId) => {
    try {
        const response = await API.put(`/order/reject-wholesale-order/${orderId}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error rejecting order:', error);
        throw error;
    }

}

export default rejectWholesaleOrder;
