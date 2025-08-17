import API from "$lib/API";

const listDistributorReturn = async (filters = {}) => {
    try {
        const response = await API.get('/distributor-return/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing distributor return:', error);
        throw error;
    }
};

export default listDistributorReturn;