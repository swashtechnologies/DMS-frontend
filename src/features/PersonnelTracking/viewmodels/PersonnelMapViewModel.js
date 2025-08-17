import { writable, get } from "svelte/store";

import { addToast } from "$lib/viewmodels/ToastViewModel";
import fetchDSELocations from "../services/fetchDSELocations";
import fetchSTLLocations from "../services/fetchSTLLocations";

export const personnelList = writable([]);
export const isPersonnelListLoading = writable(false);
export const paginationData = writable({});


export const fetchFilteredPersonnels = async (isWholesale, filterParams = {}) => {
    try {
        isPersonnelListLoading.set(true);
        const { tenantId } = filterParams;
        const requestParams = {};
        if (tenantId) requestParams.tenantId = tenantId;
        if (!isWholesale) {


            const priorityKeys = ["dseId", "distId", "stlId", "asmId", "rsmId", "nsmId"];
            const selectedKey = priorityKeys.find((key) => filterParams[key]);
            requestParams.userIdOfInterest = filterParams[selectedKey];
            let response = await fetchDSELocations(requestParams);
            console.log(response)
            personnelList.set(response.data);
        } else {
            const priorityKeys = ["stlId", "asmId", "rsmId", "nsmId"];
            const selectedKey = priorityKeys.find((key) => filterParams[key]);
            requestParams.userIdOfInterest = filterParams[selectedKey];
            let response = await fetchSTLLocations(requestParams);
            console.log(response)
            personnelList.set(response.data);
        }
    } catch (error) {
        console.error("Error fetching personnel list:", error);
        addToast({ type: "error", message: error.message });
    } finally {
        isPersonnelListLoading.set(false);
    }

}