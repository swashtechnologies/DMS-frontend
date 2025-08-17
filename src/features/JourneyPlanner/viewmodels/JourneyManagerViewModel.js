import { writable } from "svelte/store";
import fetchFilteredPersonalJourney from "../services/fetchFilteredPersonalJourney";
import createPersonalJourney from "../services/createPersonalJourney";
import updatePersonalJourney from "../services/updatePersonalJourney";
import deletePersonalJourney from "../services/deletePersonalJourney";


import { addToast } from "$lib/viewmodels/ToastViewModel";

export const isJourneyLoading = writable(false);
export const journeyList = writable([]);
export const paginationData = writable({});
export const selectedJourney = writable({});
export const modalStatus = writable({
    create: false,
    update: false,
    delete: false
});

export const updateModalStatus = (key, value) => {
    modalStatus.update(status => ({ ...status, [key]: value }));
};

export const setSelectedJourney = (data) => {
    selectedJourney.set(data);
}

export const resetModalStatus = () => {
    modalStatus.set({ create: false, update: false, delete: false });
};

export const handleCreateJourney = async (data) => {
    try {
        const response = await createPersonalJourney(data);
        addToast({
            type: "success",
            message: "Journey created successfully"
        });
        updateModalStatus('create', false);
    } catch (error) {
        console.error('Error creating personal journey:', error);
        addToast({
            type: "error",
            message: error.message
        });

    }

}

export const handleUpdateJourney = async (data) => {
    try {
        const { _id, ...rest } = data;

        // Build and clean relevantData
        const rawData = {
            weekday: data.weekday,
            date: data.date,
            bsDate: data.bsDate,
            from: data.from,
            to: data.to,
            distributorName: data.distributorName,
            night: data.night,
            remarks: data.remarks
        };

        const relevantData = Object.fromEntries(
            Object.entries(rawData).filter(
                ([_, value]) => value !== null && value !== undefined && value !== ''
            )
        );

        const response = await updatePersonalJourney(_id, relevantData);

        addToast({
            type: "success",
            message: "Journey updated successfully"
        });
        updateModalStatus('update', false);
    } catch (error) {
        console.error('Error updating personal journey:', error);
        addToast({
            type: "error",
            message: error.message
        });
    }
}


export const handleDeleteJourney = async (data) => {
    try {
        const response = await deletePersonalJourney(data._id);
        addToast({
            type: "success",
            message: "Journey deleted successfully"
        });
        updateModalStatus('delete', false);
    } catch (error) {
        console.error('Error deleting personal journey:', error);
        addToast({
            type: "error",
            message: error.message
        });
    }
}

export const handleFetchFilteredPersonalJourney = async (filters = {}) => {
    isJourneyLoading.set(true);
    try {
        const {
            tenantId,
            isForSelf,
            weekday,
            startDate,
            endDate,
            page,
            limit
        } = filters;

        const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
        const selectedKey = priorityKeys.find((key) => filters[key]);

        const requestParams = {
            tenantId,
            isForSelf,
            weekday,
            startDate,
            endDate,
            page,
            limit,
        };

        if (selectedKey) {
            requestParams.userId = filters[selectedKey];
        }

        // Remove keys with null, undefined, or empty string values
        Object.keys(requestParams).forEach((key) => {
            const value = requestParams[key];
            if (value === null || value === undefined || value === "") {
                delete requestParams[key];
            }
        });

        const response = await fetchFilteredPersonalJourney(requestParams);
        console.log(response);

        journeyList.set(response.data || []);
        paginationData.set(response.paginationData || {});
    } catch (error) {
        addToast({ type: "error", message: error.message });
    } finally {
        isJourneyLoading.set(false);
    }
};
