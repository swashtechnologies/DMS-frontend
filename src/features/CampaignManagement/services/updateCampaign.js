import API from "$lib/API";

const updateCampaign = async (id, data) => {
    try {
        const result = await API.put(`campaign/update/${id}`);
        if (result.success) {
            return result;
        }
        else {
            throw Error(result.message)
        }
    }
    catch (error) {
        console.log(error);
        throw error
    }
}
export default updateCampaign;