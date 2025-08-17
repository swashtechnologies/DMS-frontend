import API from "$lib/API";

const getDSEByRouteId = async (routeId, tenantId) => {
    try{
        const response = await API.get(`/outlet/get-dse-by-route-id`, {
            routeId: routeId,
            tenantId: tenantId
        });
        return response;
    }
    catch(error){
        console.error('Error getting DSE by route ID:', error);
        throw error;
    }
}

export default getDSEByRouteId;