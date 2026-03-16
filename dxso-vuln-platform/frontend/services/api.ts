const API_BASE_URL = "";

export const fetchMetrics = async () => {
    const res = await fetch(`${API_BASE_URL}/api/dashboard/metrics`);
    if (!res.ok) throw new Error("Failed to fetch metrics");
    return res.json();
};

export const fetchAssets = async (page = 1, limit = 50) => {
    const res = await fetch(`${API_BASE_URL}/api/assets?page=${page}&limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch assets");
    return res.json();
};

export const fetchTargets = async () => {
    const res = await fetch(`${API_BASE_URL}/api/targets`);
    if (!res.ok) throw new Error("Failed to fetch targets");
    return res.json();
};

export const createTarget = async (name: string, hosts: string) => {
    const res = await fetch(`${API_BASE_URL}/api/targets`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name, hosts}),
    });
    if (!res.ok) throw new Error("Failed to create target");
    return res.json();
};

export const fetchScans = async () => {
    const res = await fetch(`${API_BASE_URL}/api/scans`);
    if (!res.ok) throw new Error("Failed to fetch scans");
    return res.json();
};

export const createScan = async (name: string, target_id: string) => {
    const res = await fetch(`${API_BASE_URL}/api/scans`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name, target_id}),
    });
    if (!res.ok) throw new Error("Failed to launch scan");
    return res.json();
};

export const fetchScanStatus = async (scan_id: string) => {
    const res = await fetch(`${API_BASE_URL}/api/scans/${scan_id}/status`);
    if (!res.ok) throw new Error("Failed to fetch scan status");
    return res.json();
};

export const fetchVulnerabilities = async (page = 1, limit = 50) => {
    const res = await fetch(`${API_BASE_URL}/api/vulnerabilities?page=${page}&limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch vulnerabilities");
    return res.json();
};

export const fetchReports = async (page = 1, limit = 50) => {
    const res = await fetch(`${API_BASE_URL}/api/reports?page=${page}&limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch reports");
    return res.json();
};
