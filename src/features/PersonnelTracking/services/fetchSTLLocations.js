import API from "$lib/API";

const fetchSTLLocations = async (filters = {}) => {
    const response = await API.get(`/live-location/fetch-stl-locations`, filters);
    if (response.success) {
        return response;
    }
    throw new Error(response.message);
}

export default fetchSTLLocations;