import API from "$lib/API";

export default async function deleteOutlet(outlet){
    try{
        const response = await API.delete(`/outlet/delete/${outlet._id}`, outlet);
        if(response.success){
            return response;
        }
        throw new Error(response.message);
    }
    catch(error){
        console.error("Error deleting outlet:", error.response?.data || error.message);
        throw error;
    }
}