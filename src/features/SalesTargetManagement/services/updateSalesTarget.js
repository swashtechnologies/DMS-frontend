import API from "$lib/API";

const updateSalesTarget = async (salesTarget) => {
    try {
        const response = await API.put(`/sales-target/update/${salesTarget._id}`, salesTarget);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        throw error;
    }
}

export default updateSalesTarget;