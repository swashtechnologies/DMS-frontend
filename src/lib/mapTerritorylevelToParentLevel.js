const mapTerritoryLevelToParentLevel = (level) => {
    switch (level) {
        case "COUNTRY": return null;
        case "PROVINCE": return "COUNTRY";
        case "TOWN": return "PROVINCE";
        case "TOWN_AREA": return "TOWN";
        case "AREA_ROUTE": return "TOWN_AREA";
    }
}

export default mapTerritoryLevelToParentLevel;