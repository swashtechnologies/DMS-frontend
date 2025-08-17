


function getUserLocation() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log("Latitude:", position.coords.latitude);
                console.log("Longitude:", position.coords.longitude);
                return {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
            },
            (error) => {
                console.error("Error getting location:", error.message);
                return {
                    latitude: null,
                    longitude: null
                };

            }
        );
    } else {

        console.error("Geolocation is not supported by this browser.");
        return {
            latitude: null,
            longitude: null
        };
    }
}

export default getUserLocation;