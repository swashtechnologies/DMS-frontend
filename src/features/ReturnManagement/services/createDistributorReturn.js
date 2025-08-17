import API from "$lib/API";

const createDistributorReturn = async (data) => {
    try {
        const response = await API.post('/distributor-return/create', data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error creating distributor return:', error);
        throw error;
    }
}

export default createDistributorReturn;