import API from "$lib/API";

const createDistributorInvoice = async (data) => {
    try {
        // Filter out keys with empty values
        const filteredData = Object.fromEntries(
            Object.entries(data).filter(([_, value]) =>
                value !== "" && value !== null && value !== undefined &&
                (!Array.isArray(value) || value.length > 0)
            )
        );

        const response = await API.post("/distributor-invoice/create", filteredData);
        if (response.success) {
            return response.data;
        } else {
            throw new Error(response.message);
        }
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

export default createDistributorInvoice;
