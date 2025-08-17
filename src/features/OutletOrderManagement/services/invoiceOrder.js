import API from "$lib/API";


const invoiceOrder = async (data) => {
    try {
        const response = await API.post('/outlet-order/invoice', data);
        if (response.success) {
            return response.data
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing orders:', error);
        throw error;
    }
}

export default invoiceOrder;