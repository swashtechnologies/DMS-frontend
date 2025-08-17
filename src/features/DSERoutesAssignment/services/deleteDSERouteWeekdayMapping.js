import API from "$lib/API";


async function deleteDSERouteWeekdayMapping(dseRouteWeekdayMappingData) {
    try {
        const response = await API.delete(`/dse-route-weekday-mapping/delete/${dseRouteWeekdayMappingData._id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error deleting DSE route weekday mapping:', error);
        throw error;
    }
}

export default deleteDSERouteWeekdayMapping;