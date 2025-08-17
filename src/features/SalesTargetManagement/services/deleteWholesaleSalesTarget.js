import API from "$lib/API";

const deleteWholesaleSalesTarget = async (salesTarget) => {
    try {
        const response = await API.delete(`/sales-target/delete-wholesale/${salesTarget._id}`);
        console.log(response)
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting sales target:', error);
        throw error;

    }
}

export default deleteWholesaleSalesTarget;