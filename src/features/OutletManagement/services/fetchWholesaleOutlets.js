import API from "$lib/API";

export async function fetchWholesaleOutlets(filters = {}) {
    const response = await API.get("/outlet/list-wholesale-outlets", filters);
    if (response.success) {
        return response;
    }
    throw new Error(response.message);
}