import API from "$lib/API";

const getDistributorInvoiceById = (id) => {
    try {
        const response = API.get(`/distributor-invoice/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error getting distributor invoice by ID:', error);
        throw error;
    }

}
export default getDistributorInvoiceById;