import API from "$lib/API";

const deleteSTLRouteWeekdayMapping = async (mapping) => {
    try {
        const result = await API.delete(`/stl-route-weekday-mapping/delete/${mapping._id}`);
        if (result.success) {
            return result;
        }
        throw new Error(result.message);
    }
    catch (error) {
        console.error('Error deleting STL route weekday mapping:', error);
        throw error;
    }
}
export default deleteSTLRouteWeekdayMapping;