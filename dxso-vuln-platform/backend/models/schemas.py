from pydantic import BaseModel
from typing import List, Optional

class TargetCreate(BaseModel):
    name: str
    hosts: str # Comma-separated or single IP/CIDR

class TargetResponse(BaseModel):
    id: str
    name: str
    hosts: str

class ScanCreate(BaseModel):
    name: str
    target_id: str

class ScanResponse(BaseModel):
    id: str
    name: str
    target_id: str
    status: str

class ScanStatusResponse(BaseModel):
    id: str
    status: str
    progress: int
    start_time: Optional[str] = None
    end_time: Optional[str] = None

class MetricResponse(BaseModel):
    total_assets: int
    total_scans: int
    critical: int
    high: int
    medium: int
    low: int

class AssetResponse(BaseModel):
    ip: str
    hostname: Optional[str] = None
    os: Optional[str] = None
    open_ports: List[str] = []

class VulnerabilityResponse(BaseModel):
    name: str
    severity: str
    cvss: float
    host: str
    port: str
    cve: str
    description: str

class ReportResponse(BaseModel):
    id: str
    scan_id: str
    timestamp: str
    status: str
    vulnerabilities: List[VulnerabilityResponse]
