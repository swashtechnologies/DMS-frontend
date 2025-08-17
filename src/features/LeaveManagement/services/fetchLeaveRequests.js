import API from "$lib/API";

const fetchLeaveRequests = async (filters = {}) => {
    try {
        const response = await API.get("/attendance/list-leave-requests", filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error("Error fetching leave requests:", error);
        throw error;
    }
}

export default fetchLeaveRequests;