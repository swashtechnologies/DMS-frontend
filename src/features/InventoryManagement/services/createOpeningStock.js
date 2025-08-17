import API from "$lib/API";

const createOpeningStock = async (data) => {
    try {
        const response = await API.post('/inventory/opening-stock/create', data);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error creating opening stock:', error);
        throw error;
    }
}
export default createOpeningStock;