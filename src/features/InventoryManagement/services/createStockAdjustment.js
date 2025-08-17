import API from "$lib/API";


const createStockAdjustment = async (data) => {
    try {
        const response = await API.post('/inventory/stock-adjustment/create', data);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error creating stock adjustment:', error);
        throw error;
    }
}

export default createStockAdjustment;