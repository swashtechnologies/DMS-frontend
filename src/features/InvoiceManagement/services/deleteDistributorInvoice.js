import API from "$lib/API";

const deleteDistributorInvoice = async (distributorInvoice) => {
    try {
        const response = await API.delete(`/distributor-invoice/${distributorInvoice.id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting distributor invoice:', error);
    }

}

export default deleteDistributorInvoice