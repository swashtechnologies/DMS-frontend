import API from "$lib/API";

const deleteSalesTarget = (salesTarget) => {
    try {
        const response = API.delete(`/sales-target/delete/${salesTarget._id}`, salesTarget);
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

export default deleteSalesTarget;