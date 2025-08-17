import API from "$lib/API";

const updateBackupRetentionPolicy = async (id, data) => {
    const response = await API.put(`/backup-and-restore/retention/update/${id}`, data);
    if (response.success) {
        return response.data;
    }
    throw new Error(response.message);
};

export default updateBackupRetentionPolicy;