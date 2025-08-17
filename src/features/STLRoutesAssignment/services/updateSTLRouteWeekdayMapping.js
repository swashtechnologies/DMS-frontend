import API from "$lib/API";


const updateSTLRouteWeekdayMapping = async (stlRouteWeekdayMappingData) => {
    try {
        const updatedData = {
            ...stlRouteWeekdayMappingData,
        };

        delete updatedData._id;
        const response = await API.put(`/stl-route-weekday-mapping/update/${stlRouteWeekdayMappingData._id}`, updatedData);

        if (response.success) {

            return response;
        }
        else{
            throw new Error(response.message);
        }
       
    }
    catch (error) {
        console.error('Error updating STL route weekday mapping:', error);
        throw error;
    }
}
export default updateSTLRouteWeekdayMapping;