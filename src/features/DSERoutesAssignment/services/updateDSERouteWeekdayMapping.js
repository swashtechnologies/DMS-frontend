import API from "$lib/API";


const updateDSERouteWeekdayMapping = async (dseRouteWeekdayMappingData) => {
    try {
        const updatedData = {
            ...dseRouteWeekdayMappingData,
        };

        delete updatedData._id;
        const response = await API.put(`/dse-route-weekday-mapping/update/${dseRouteWeekdayMappingData._id}`, updatedData);

        if (response.success) {

            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error updating DSE route weekday mapping:', error);
        throw error;
    }
}
export default updateDSERouteWeekdayMapping;