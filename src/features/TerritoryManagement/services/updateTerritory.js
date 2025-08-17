import API from "$lib/API";

const updateTerritory = async (data, excludedFields = ["_id", "createdAt", "updatedAt", "__v"]) => {
    try {
        if (!data || typeof data !== "object") {
            throw new Error("Invalid data: Expected an object.");
        }

        // Remove specified excluded fields
        const filteredData = Object.fromEntries(
            Object.entries(data).filter(([key]) => !excludedFields.includes(key))
        );

        // Send API request to update territory
        const response = await API.put(`/territory/update/${data._id}`, filteredData);

        if (response.success) {
            return response.data;
        }

        throw new Error(response.message || "Failed to update territory.");

    } catch (error) {
        console.error("Error updating territory:", error.response?.data || error.message);
        return { success: false, message: error.response?.data?.message || "Failed to update territory." };
    }
};

export default updateTerritory;
