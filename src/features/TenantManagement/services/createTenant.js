import API from "$lib/API";

const createTenant = async (tenant) => {
    try {
        const formData = new FormData();
        formData.append('name', tenant.name);
        formData.append('status', tenant.status);
        if (tenant.logo) {
            formData.append('tenantLogo', tenant.logo);
        }

        // Note: For multipart, we should NOT set the Content-Type header manually
        const response = await API.post('/tenant/create', formData, {
            'Content-Type': 'multipart/form-data'

        });

        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error creating tenant:', error);
        throw error;
    }
};

export default createTenant;
