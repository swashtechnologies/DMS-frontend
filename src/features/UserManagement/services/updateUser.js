import API from "$lib/API";

const updateUser = async (user) => {
    try {
        if (!user || !user._id) {
            throw new Error("Invalid user data: Missing user ID.");
        }

        // Clean up user object by removing unnecessary fields
        const excludedFields = ["_id", "password", "path", "confirmPassword", "createdAt", "updatedAt", "__v"];
        const userData = Object.fromEntries(
            Object.entries(user).filter(([key]) => !excludedFields.includes(key))
        );

        // Send API request to update user
        const response = await API.put(`/user/update/${user._id}`, userData);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);

    } catch (error) {
        console.error("Error updating user:", error.response?.data || error.message);
        throw error
    }
};

export default updateUser;
