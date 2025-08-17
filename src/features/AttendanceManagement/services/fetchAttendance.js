import API from "$lib/API";


const fetchAttendance = async (filters = {}) => {
    try {
        const response = await API.get('/attendance/list-attendance', filters);
        if (response.success) {
            return response;
        }
        throw new Error(response.message);
    }
    catch (error) {
        console.error('Error fetching attendance:', error);
        throw error;
    }
}
export default fetchAttendance;