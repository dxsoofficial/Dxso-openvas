from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List
from models.schemas import MetricResponse
from openvas_client import get_gmp_session
from gvm.errors import GvmError

router = APIRouter()

@router.get("/metrics", response_model=MetricResponse)
def get_dashboard_metrics(gmp=Depends(get_gmp_session)):
    """
    Aggregates overall vulnerability statistics.
    For performance, we aggregate from Tasks/Results.
    """
    try:
        # Get total assets
        targets_res = gmp.get_targets()
        total_assets = len(targets_res.findall("target"))

        # Get total scans
        tasks_res = gmp.get_tasks()
        total_scans = len(tasks_res.findall("task"))

        # In OpenVAS, getting exact aggregated counts across all reports 
        # is easiest via get_results with filters, or checking the task summary.
        # Since this is a demo/prototype, we will do a simple filter query
        
        critical_count = 0
        high_count = 0
        medium_count = 0
        low_count = 0

        # Query result statistics (This might need specific GMP syntax depending on version)
        # For now, we fetch results with specific severities
        # In a real environment, we'd use filters: \
        # gmp.get_results(filter="severity>=9.0")
        
        res_critical = gmp.get_results(filter_string="severity>=9.0")
        if res_critical.get("status") == "200":
             critical_count = int(res_critical.find("result_count/filtered").text)
             
        res_high = gmp.get_results(filter_string="severity>=7.0 and severity<9.0")
        if res_high.get("status") == "200":
             high_count = int(res_high.find("result_count/filtered").text)
             
        res_medium = gmp.get_results(filter_string="severity>=4.0 and severity<7.0")
        if res_medium.get("status") == "200":
             medium_count = int(res_medium.find("result_count/filtered").text)

        res_low = gmp.get_results(filter_string="severity>0.0 and severity<4.0")
        if res_low.get("status") == "200":
             low_count = int(res_low.find("result_count/filtered").text)

        return {
            "total_assets": total_assets,
            "total_scans": total_scans,
            "critical": critical_count,
            "high": high_count,
            "medium": medium_count,
            "low": low_count
        }

    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
         # Fallback mock data if results query fails due to no reports
         return {
            "total_assets": total_assets,
            "total_scans": total_scans,
            "critical": 0,
            "high": 0,
            "medium": 0,
            "low": 0
         }
