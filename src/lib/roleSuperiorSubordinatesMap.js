const roleHierarchy = {
    ADMIN: ['NSM'],
    NSM: ['RSM'],
    RSM: ['ASM'],
    ASM: ['STL'],
    STL: ['DIST'],
    DIST: ['DSE'],
    DSE: [] // DSE has no subordinates
};

const getDirectSuperiorRole = (role) => {
    switch (role) {
        case 'DSE': return 'DIST';
        case 'DIST': return 'STL';
        case 'STL': return 'ASM';
        case 'ASM': return 'RSM';
        case 'RSM': return 'NSM';
        case 'NSM': return 'ADMIN'; // NSM has no superior
        case 'ADMIN': return null;
        default: return null;
    }
};

const getAllSuperiorRoles = (role) => {
    const roles = [];
    let currentRole = role;
    while (currentRole) {
        roles.push(currentRole);
        if (currentRole === 'NSM') break;
        currentRole = getDirectSuperiorRole(currentRole);
    }
    return roles;
};

const getDirectSubordinateRoles = (role) => {
    const directSubordinateRoles = roleHierarchy[role] || [];
    return directSubordinateRoles[0]
};

const getAllSubordinateRoles = (role) => {
    const subordinates = [];
    let queue = [...getDirectSubordinateRoles(role)];

    while (queue.length > 0) {
        const currentRole = queue.shift();
        subordinates.push(currentRole);
        queue.push(...getDirectSubordinateRoles(currentRole));
    }

    return subordinates;
};

export {
    getDirectSuperiorRole,
    getAllSuperiorRoles,
    getDirectSubordinateRoles,
    getAllSubordinateRoles
};
