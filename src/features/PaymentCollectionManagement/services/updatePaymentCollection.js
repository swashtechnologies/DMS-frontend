import API from "$lib/API";

const updatePaymentCollection = async (id, data) => {
    try {
        const response = await API.put(`/payment-collection/update/${id}`, data, {
            'Content-Type': 'multipart/form-data'
        });
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error updating payment collection:', error);
        throw error;
    }
};

export default updatePaymentCollection;