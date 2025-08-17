import API from "$lib/API";

const fetchDSELocations = async (filters = {}) => {
    const response = await API.get(`/live-location/fetch-dse-locations`, filters);
    if (response.success) {
        return response;
    }
    throw new Error(response.message);
}

export default fetchDSELocations;