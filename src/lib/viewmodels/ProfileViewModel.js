import { writable } from "svelte/store";
import API from "$lib/API";
import { goto } from "$app/navigation";

export const isAuthenticated = writable(false);

export const userStore = writable({
    tenantId: '',
    email: '',
    role: '',
    username: '',
    phoneNumber: '',
    profilePicture: '',
    citizenshipNumber: '',
    territoryIds: [],
    reportsTo: '',
    assignedSubordinates: []
});

export function setUser(data) {
    userStore.set({
        _id: data._id || '',
        tenantId: data.tenantId || '',
        email: data.email || '',
        role: data.role || '',
        username: data.username || '',
        phoneNumber: data.phoneNumber || '',
        citizenshipNumber: data.citizenshipNumber || '',
        profilePicture: data.profilePicture || '',
        territoryIds: data.territoryIds || [],
        reportsTo: data.reportsTo || '',
        assignedSubordinates: data.assignedSubordinates || []
    });
}


export function updateUser(key, value) {
    userStore.update(user => {
        return { ...user, [key]: value };
    });
}

function setAuthenticated(value) {
    isAuthenticated.set(value);
}

export async function checkAuthenticated() {
    try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error("No token found");

        const response = await API.get('/auth/me');

        if (response.success) {
            localStorage.setItem('tenantName', response.data.tenantName);
            localStorage.setItem('tenantLogo', response.data.tenantLogo);
            console.log(response)
            setAuthenticated(true);
            setUser(response.data);
        
        } else {
            throw new Error("Authentication failed");
        }
    } catch (error) {
        console.log(error.message)
        setAuthenticated(false);
        goto("/auth/login");
    }
}



export function clearUser() {
    userStore.set({
        tenantId: '',
        email: '',
        role: '',
        username: '',
        phoneNumber: '',
        citizenshipNumber: '',
        profilePicture: '',
        territories: [],
        reportsTo: '',
        assignedSubordinates: []
    });
}