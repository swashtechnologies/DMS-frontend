import API from "$lib/API";

const createUser = async (user) => {
    try {
        const formData = new FormData();



        // Ensure territoryIds is an array if it's a single value
        if (user.territoryIds && !Array.isArray(user.territoryIds)) {
            user.territoryIds = [user.territoryIds];
        }

        // Append user data to FormData
        for (const key in user) {
            if (user.hasOwnProperty(key)) {
                if (key === "profilePicture" && user[key] instanceof File) {
                    formData.append(key, user[key]); // Ensure it's a file


                } else if (Array.isArray(user[key])) {
                    // Append array values properly
                    user[key].forEach((value) => formData.append(`${key}[]`, value));
                } else {
                    formData.append(key, user[key]);
                }
            }
        }

        const response = await API.post('/user/create', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        if (response.success) {
            return response.data;
        }
        throw new Error(response.message);
    } catch (error) {
        console.error('Error creating user:', error);
        throw error;
    }
};

export default createUser;
