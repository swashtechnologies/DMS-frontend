import { writable, get } from "svelte/store";
import { addToast } from "$lib/viewmodels/ToastViewModel";

export const modalStatus = writable({ create: false, update: false, delete: false });
export const leaveRequestList = writable([]);
export const isLeaveRequestLoading = writable(false);
export const paginationData = writable({});
export const selectedLeaveRequest = writable(null);


import fetchLeaveRequests from "../services/fetchLeaveRequests";
import deleteLeaveRequest from "../services/deleteLeaveRequest";
import approveLeaveRequest from "../services/approveLeaveRequest";
import rejectLeaveRequest from "../services/rejectLeaveRequest";

export const updateModalStatus = (key, value) => {
    modalStatus.update((state) => {
        state[key] = value;
        return state;
    });
}

export const resetModalStatus = () => {
    modalStatus.set({ create: false, update: false, delete: false });
};

export const setSelectedLeaveRequest = (leaveRequest) => {
    selectedLeaveRequest.set(leaveRequest);
};



export const handleFetchLeaveRequests = async (filters = {}) => {
    console.log("Filters ", filters)
    isLeaveRequestLoading.set(true);

    try {
        const { tenantId, includeHierarchy, statuses, startDate, page, limit, endDate } = filters;

        const priorityKeys = ["dseId", "distId", "stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            page,
            limit,
            startDate,
            statuses,
            endDate,
            tenantId,
            includeHierarchy
        };

        //filter out invalid requestParams
        Object.keys(requestParams).forEach((key) => {
            if (requestParams[key] === "" || requestParams[key] === null || requestParams[key] === undefined ||
                (Array.isArray(requestParams[key]) && requestParams[key].length === 0)) {
                delete requestParams[key];
            }
        });

        // Only include userIdOfInterest if a role-specific key is found
        if (selectedKey) {
            requestParams.userIdOfInterest = filters[selectedKey];
        }
        console.log("Filters ", requestParams)

        const response = await fetchLeaveRequests(requestParams);
        console.log(response);

        leaveRequestList.set(response.data || []);
        paginationData.set(response.paginationData || {});
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to fetch reports." });
    } finally {
        isLeaveRequestLoading.set(false);
    }
};

export const handleApproveLeaveRequest = async (leaveRequestId) => {
    try {
        await approveLeaveRequest(leaveRequestId);
        addToast({ type: "success", message: "Leave request approved successfully." });
        
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to approve leave request." });
    }
}

export const handleRejectLeaveRequest = async (leaveRequestId) => {
    try {
        await rejectLeaveRequest(leaveRequestId);
        addToast({ type: "success", message: "Leave request rejected successfully." });
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to reject leave request." });
    }
}

export const handleDeleteLeaveRequest = async (leaveRequestId) => {
    try {
        await deleteLeaveRequest(leaveRequestId);
        addToast({ type: "success", message: "Leave request deleted successfully." });
    } catch (error) {
        addToast({ type: "error", message: error.message || "Failed to delete leave request." });
    }
}
