import API from "$lib/API";

const createSTLRouteWeekdayMapping = async (data) => {
    try {
        const result = await API.post('/stl-route-weekday-mapping/create', data);
        if (result.success) {
            return result;
        }
        else {
            throw new Error(result.message);
        }

    }
    catch (error) {
        console.error('Error creating STL route weekday mapping:', error);
        throw error;
    }
}

export default createSTLRouteWeekdayMapping;