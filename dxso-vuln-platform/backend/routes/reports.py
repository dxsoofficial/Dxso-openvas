from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List
from models.schemas import ReportResponse
from openvas_client import get_gmp_session
from services.report_parser import parse_report_xml
from gvm.errors import GvmError

router = APIRouter()

@router.get("", response_model=List[ReportResponse])
def get_reports(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    gmp=Depends(get_gmp_session)
):
    try:
        first = (page - 1) * limit + 1
        filter_str = f"first={first} rows={limit} sort=creation_time"
        
        res = gmp.get_reports(filter_string=filter_str)
        reports = []
        for report in res.findall("report"):
            vulns = parse_report_xml(report)
            reports.append({
                "id": report.get("id"),
                "scan_id": report.find("task").get("id") if report.find("task") is not None else "Unknown",
                "timestamp": report.findtext("creation_time", default=""),
                "status": "Completed", # Reports imply completion
                "vulnerabilities": vulns
            })
            
        return reports

    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))
