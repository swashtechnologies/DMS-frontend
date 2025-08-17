import API from "$lib/API";

async function listDSERouteWeekdayMapping(filters = {}) {
    try {
        const response = await API.get('/dse-route-weekday-mapping/list', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error listing DSE route weekday mapping:', error);
        throw error;
    }
}

export default listDSERouteWeekdayMapping;