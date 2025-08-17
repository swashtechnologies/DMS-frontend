import API from "../../../lib/API";


const listTerritoryForUserCreation = async (tenantId='', role='', territoryLevel='', parentTerritoryIds=[], editMode=false, territoryIds=[]) => {
    try {
        let result = await API.get("territory/list-for-user-creation", {
            role: role,
            editMode: editMode,
            tenantId: tenantId,
            level: territoryLevel,
            parentTerritoryIds: [],
            territoryIds: []
        });
        if (result.success) {
            return result.data;
        }
        throw new Error(result.message)
    } catch (e) {
        console.log(e);
        throw e;
    }
}


export default listTerritoryForUserCreation;