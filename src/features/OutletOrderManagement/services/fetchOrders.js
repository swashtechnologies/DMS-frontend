import API from "$lib/API";

export async function fetchOrders(filters = {}) {
    try {
        const response = await API.get('/order/list', filters);
        if (response.success) {
            return response
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing orders:', error);
        throw error;
    }
}