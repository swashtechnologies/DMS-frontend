import API from "$lib/API";

const fetchTerritories = async (level = null, parentTerritoryIds = null, territoryIds = null) => {
    let queryParams = {};

    try {
        // Add level if provided
        if (level !== null && level !== undefined && level !== "") {
            queryParams.level = level;
        }

        // Only add parentTerritoryIds if it is an array with elements or a valid non-array value
        if (
            parentTerritoryIds !== null &&
            parentTerritoryIds !== undefined &&
            ((Array.isArray(parentTerritoryIds) && parentTerritoryIds.length > 0) || (!Array.isArray(parentTerritoryIds)))
        ) {
            queryParams.parentTerritoryIds = parentTerritoryIds;
        }

        // Only add territoryIds if it is an array with elements or a valid non-array value
        if (
            territoryIds !== null &&
            territoryIds !== undefined &&
            ((Array.isArray(territoryIds) && territoryIds.length > 0) || (!Array.isArray(territoryIds)))
        ) {
            queryParams.territoryIds = territoryIds;
        }

        console.log("queryParams", queryParams);

        // Make the API call and pass query parameters correctly using `params`
        const response = await API.get('/territory/list', queryParams);
        console.log("Territories list ", response);

        if (response.success) {
            return response.data;
        }

        throw new Error(response.message);
    } catch (error) {
        console.error("Error fetching territories:", error);
        throw error;
    }
};

export default fetchTerritories;
