
const mapRoleEnumToRole = (roleEnum) => {
    switch (roleEnum) {
        case "ADMIN":
            return 'Super Administrator';
        case "NSM":
            return 'National Sales Manager';
        case "RSM":
            return 'Regional Sales Manager';
        case "ASM":
            return 'Area Sales Manager';
        case "STL":
            return 'Sales Team Leader';
        case "DSE":
            return 'Distributor Sales Executive';
        default:
            return null;
    }
};

export default mapRoleEnumToRole;