import API from "$lib/API";

const createBackupRetentionPolicy = async (data) => {
    try {
        const response = await API.post("/backup-and-restore/retention/create", data);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error creating backup retention policy:", error.response?.data || error.message);
        throw error;
    }
}

export default createBackupRetentionPolicy;