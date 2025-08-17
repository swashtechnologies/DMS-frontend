import API from "$lib/API";

const deletePaymentCollection = async (id) => {
    try {
        const response = await API.delete(`/payment-collection/delete/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting payment collection:', error);
        throw error;
    }
}

export default deletePaymentCollection;