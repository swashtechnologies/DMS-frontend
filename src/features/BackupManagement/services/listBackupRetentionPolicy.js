import API from "$lib/API";

const listBackupRetentionPolicy = async () => {
    const response = await API.get("/backup-and-restore/retention/list");
    if (response.success) {
        return response.data;
    }
    throw new Error(response.message);
}

export default listBackupRetentionPolicy;