import API from "$lib/API";

const listSTLRouteWeekdayMapping = async (filters = {}) => {
    try {
        const response = await API.get("/stl-route-weekday-mapping/list", filters);
        if (response) {
            return response;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error("Error listing STL route weekday mapping:", error);
        throw error;
    }

}

export default listSTLRouteWeekdayMapping;