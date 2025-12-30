export const flattenOrgData = (root) => {
    const employees = [];
    const traverse = (node) => {
        employees.push({
            id: node.id,
            name: node.name,
            role: node.role,
            division: node.division || 'Unknown',
            department: node.department || 'Unknown',
            team: node.team,
            entity: node.entity || 'Unknown',
            location: node.location || 'Unknown',
            detailedLocation: node.detailedLocation || '주소 미입력',
            workerStatus: node.workerStatus || 'Office',
            gender: node.gender || 'Unknown',
            startDate: node.startDate,
            reportsTo: null
        });
        if (node.children) {
            node.children.forEach(child => traverse(child));
        }
    };
    traverse(root);
    return employees;
};

export const calculateStats = (root) => {
    const employees = flattenOrgData(root);

    const divisions = new Set();
    const departments = new Set();
    const teams = new Set();

    const teamCounts = {};
    const depthCounts = {};
    const entityCounts = {};
    const locationCounts = {};
    const genderCounts = {};
    const tenureCounts = { '1년 미만': 0, '1~3년': 0, '3~5년': 0, '5년 이상': 0 };

    let totalDepth = 0;
    const now = new Date();

    const traverse = (node, depth = 0) => {
        // Collect Structure
        if (node.division) divisions.add(node.division);
        if (node.department) departments.add(node.department);
        if (node.team) teams.add(node.team);

        // Team Stats
        const team = node.team || 'Unassigned';
        teamCounts[team] = (teamCounts[team] || 0) + 1;

        // Depth
        depthCounts[depth] = (depthCounts[depth] || 0) + 1;
        totalDepth = Math.max(totalDepth, depth);

        // Entity & Location
        const entity = node.entity || 'Unknown';
        entityCounts[entity] = (entityCounts[entity] || 0) + 1;

        const loc = node.location || 'Unknown';
        locationCounts[loc] = (locationCounts[loc] || 0) + 1;

        // Gender
        const gender = node.gender || 'Unknown';
        genderCounts[gender] = (genderCounts[gender] || 0) + 1;

        // Tenure
        if (node.startDate) {
            const start = new Date(node.startDate);
            const diffTime = Math.abs(now - start);
            const diffYears = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 365));

            if (diffYears <= 1) tenureCounts['1년 미만']++;
            else if (diffYears <= 3) tenureCounts['1~3년']++;
            else if (diffYears <= 5) tenureCounts['3~5년']++;
            else tenureCounts['5년 이상']++;
        }

        if (node.children) {
            node.children.forEach(child => traverse(child, depth + 1));
        }
    };

    traverse(root);

    // Format Helpers
    const formatForChart = (obj) => Object.keys(obj).map(key => ({ name: key, value: obj[key] }));
    const formatDepth = (obj) => Object.keys(obj).map(key => ({ name: `${key}단계`, count: obj[key] }));

    return {
        employees,
        divisions: Array.from(divisions),
        departments: Array.from(departments),
        teams: Array.from(teams),
        totalEmployees: employees.length,
        totalDepartments: Object.keys(teamCounts).length,
        maxDepth: totalDepth + 1,
        deptDistribution: formatForChart(teamCounts),
        hierarchyDepth: formatDepth(depthCounts),
        entityDistribution: formatForChart(entityCounts),
        locationDistribution: formatForChart(locationCounts),
        genderDistribution: Object.keys(genderCounts).map(k => ({ name: k === 'Male' ? '남성' : '여성', value: genderCounts[k] })),
        tenureDistribution: Object.keys(tenureCounts).map(k => ({ name: k, count: tenureCounts[k] }))
    };
};
