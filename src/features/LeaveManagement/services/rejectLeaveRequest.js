import API from "$lib/API";

const rejectLeaveRequest = async (id) => {
    try {
        const response = await API.put(`/attendance/reject-leave-request/${id}`);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error rejecting leave request:", error);
        throw error;
    }
}

export default rejectLeaveRequest;