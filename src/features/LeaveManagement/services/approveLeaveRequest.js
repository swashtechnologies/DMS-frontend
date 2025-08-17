import API from "$lib/API";

const approveLeaveRequest = async (id) => {
    try {
        const response = await API.put(`/attendance/approve-leave-request/${id}`);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error approving leave request:", error);
        throw error;
    }
}

export default approveLeaveRequest;