import API from "$lib/API";

const listAllDatabaseCollections = async () => {
    const response = await API.get("/backup-and-restore/collection/list");
    if (response.success) {
        return response.data;
    }
    throw new Error(response.message);
};

export default listAllDatabaseCollections;