import API from "$lib/API";

const createDSERouteWeekdayMapping = async (data) => {
    try {
        const response = await API.post('/dse-route-weekday-mapping/create', data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);

    }
    catch (error) {
        console.error('Error creating DSE route weekday mapping:', error);
        throw error;
    }

}

export default createDSERouteWeekdayMapping;