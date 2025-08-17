import API from "$lib/API";

const deleteUser = async (user) => {
    try {
        const response = await API.delete(`/user/delete/${user._id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
};

export default deleteUser;