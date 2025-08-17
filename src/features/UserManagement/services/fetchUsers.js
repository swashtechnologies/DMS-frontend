import API from "$lib/API";

const fetchUsers = async (filters) => {
    try {
        console.log("User filters ", filters)
        const response = await API.get('/user/list', filters);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error listing users:', error);
        throw error;
    }
};

export default fetchUsers;