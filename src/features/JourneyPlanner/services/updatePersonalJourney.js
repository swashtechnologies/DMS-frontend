import API from "$lib/API";

const updatePersonalJourney = async (id, data) => {
    try {
        const response = await API.put(`/personal-journey/update/${id}`, data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.log(error)
        throw error;
    }
}

export default updatePersonalJourney;