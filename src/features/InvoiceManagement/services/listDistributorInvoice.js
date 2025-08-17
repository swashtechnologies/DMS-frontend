import API from "$lib/API";


const listDistributorInvoice = async (filters = {}) => {
    try {
        const response = await API.get('/distributor-invoice/list', filters);
        console.log(response)
        if (response.success) {

            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error listing distributor invoice:', error);
        throw error;
    }


}

export default listDistributorInvoice;