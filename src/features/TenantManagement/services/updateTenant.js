import API from "$lib/API";

export const updateTenant = async (tenant) => {
    try {
        const formData = new FormData();
        formData.append('name', tenant.name);
        formData.append('status', tenant.status);
        if (tenant.logo) {
            formData.append('tenantLogo', tenant.logo);
        }

        const response = await API.put(`/tenant/update/${tenant._id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return response.data;
    } catch (error) {
        console.error("Error updating tenant:", error);
        throw error;
    }
};

export default updateTenant;
