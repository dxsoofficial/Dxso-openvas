from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List
from models.schemas import VulnerabilityResponse
from openvas_client import get_gmp_session
from services.report_parser import parse_report_xml
from gvm.errors import GvmError
import math

router = APIRouter()

@router.get("", response_model=List[VulnerabilityResponse])
def get_vulnerabilities(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    gmp=Depends(get_gmp_session)
):
    try:
        # To get specific pages of vulnerabilities securely from OpenVAS,
        # we can fetch results with pagination arguments via the GMP filter.
        first = (page - 1) * limit + 1
        filter_str = f"first={first} rows={limit} sort=severity"
        
        res = gmp.get_results(filter_string=filter_str)
        # We can reuse the report layout parser logic here or parse results directly
        vulnerabilities = []
        for result in res.findall("result"):
            name = result.findtext("name", default="Unknown")
            severity = result.findtext("severity", default="Log")
            host = result.findtext("host", default="Unknown")
            port = result.findtext("port", default="Unknown")
            description = result.findtext("description", default="")
            
            nvt = result.find("nvt")
            cvss_base = 0.0
            cve = "N/A"
            if nvt is not None:
                cvss_base = float(nvt.findtext("cvss_base", default="0.0"))
                refs = nvt.find("refs")
                if refs is not None:
                    for ref in refs.findall("ref"):
                        if ref.get("type") == "cve":
                            cve = ref.get("id")
                            break

            mapped_severity = "Low"
            sev_val = float(severity) if severity != "Log" and severity else 0.0
            if sev_val >= 9.0:
                mapped_severity = "Critical"
            elif sev_val >= 7.0:
                mapped_severity = "High"
            elif sev_val >= 4.0:
                mapped_severity = "Medium"

            vuln = VulnerabilityResponse(
                name=name,
                severity=mapped_severity,
                cvss=cvss_base,
                host=host,
                port=port,
                cve=cve,
                description=description.strip()
            )
            vulnerabilities.append(vuln)
            
        return vulnerabilities

    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))
