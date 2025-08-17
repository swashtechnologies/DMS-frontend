import API from "$lib/API";

export async function updateOutletData(data) {
    try {
        const idExcludedFields = ["_id", "createdAt", "updatedAt", "__v"];

        // Sanitize and filter out excluded and empty values
        const updateData = Object.fromEntries(
            Object.entries(data).filter(
                ([key, value]) =>
                    !idExcludedFields.includes(key) &&
                    value !== undefined &&
                    value !== null &&
                    value !== ""
            )
        );

        const response = await API.put(`/outlet/update/${data._id}`, updateData);

        if (response.success) {
            return response;
        }

        throw new Error(response.message || "Failed to update outlet");
    } catch (error) {
        console.error("Update Outlet Error:", error.message);
        throw error;
    }
}

export default updateOutletData;
