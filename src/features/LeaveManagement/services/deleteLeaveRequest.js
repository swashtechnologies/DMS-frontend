import API from "$lib/API";

const deleteLeaveRequest = async (id) => {
    try {
        const response = await API.delete(`/attendance/delete-leave-request/${id}`);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error deleting leave request:", error);
        throw error;
    }

}

export default deleteLeaveRequest