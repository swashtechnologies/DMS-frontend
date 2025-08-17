import API from "$lib/API";

const createPaymentCollection = async (data) => {
    try {
        const response = await API.post("/payment-collection/create", data, {
            'Content-Type': 'multipart/form-data'
        });
        return response.data;
    } catch (error) {
        console.error("Error creating payment collection:", error);
        throw error;
    }
};

export default createPaymentCollection;