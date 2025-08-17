import API from "$lib/API";

const deleteBackupRetentionPolicy = async (id) => {
    const response = await API.delete(`/backup-and-restore/retention/delete/${id}`);
    if (response.success) {
        return response.data;
    }
    throw new Error(response.message);
};

export default deleteBackupRetentionPolicy;