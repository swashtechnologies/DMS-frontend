import API from "$lib/API";

export async function fetchOutlets(filters={}) {
    const response = await API.get("/outlet/list", filters);
    if (response.success) {
        return response;
    }
    throw new Error(response.message);
}