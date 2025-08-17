
import API from "$lib/API";

const fetchPotentialSuperiors = async (role, tenantId) => {
    try {
        const response = await API.get(`/user/potential-superiors`, {
            role,
            tenantId
        });
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error fetching superiors:', error);
        throw error;
    }
};

export default fetchPotentialSuperiors;