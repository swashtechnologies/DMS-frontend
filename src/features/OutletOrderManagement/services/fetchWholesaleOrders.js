import API from "$lib/API";

export async function fetchWholesaleOrders(filters = {}) {
    try {
        const response = await API.get('/order/list-wholesale-order', filters);
        if (response.success) {
            return response
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing orders:', error);
        throw error;
    }
}