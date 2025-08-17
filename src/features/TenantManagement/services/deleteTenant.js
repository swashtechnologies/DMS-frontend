import API from "$lib/API";

export const deleteTenant = async (tenant) => {
    try {
        const response = await API.delete(`/tenant/delete/${tenant._id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error deleting tenant:', error);
        throw error;
    }
};

export default deleteTenant;