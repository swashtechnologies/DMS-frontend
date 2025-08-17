import API from "$lib/API";

const getDistributorInvoiceByCode = async (code) => {
    try {
        const response = await API.get(`/distributor-invoice/get/code/${code}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error getting distributor invoice by code:', error);
        throw error;
    }
}

export default getDistributorInvoiceByCode;