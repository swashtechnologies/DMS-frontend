import API from "$lib/API";

const updateWholesaleSalesTarget = async (salesTarget) => {
    try {
        const { _id, ...rest } = salesTarget;
     
        const response = await API.put(`/sales-target/update-wholesale/${salesTarget._id}`, {...rest});
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        throw error;
    }
}

export default updateWholesaleSalesTarget;