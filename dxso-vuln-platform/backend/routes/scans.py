from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from typing import List
from models.schemas import ScanCreate, ScanResponse, ScanStatusResponse
from openvas_client import get_gmp_session
from services.metadata import fetch_and_cache_metadata
from gvm.errors import GvmError
from gvm.protocols.gmp import Gmp
import time
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

def background_scan_launcher(task_id: str, gmp_client_creator):
    """
    Since we need a separate connection for the background task to not share
    with the request thread, we re-instantiate or just start the task.
    OpenVAS handles scan execution async internally once started.
    """
    from openvas_client import client_manager
    try:
        gmp = client_manager.get_gmp()
        gmp.start_task(task_id)
        logger.info(f"Scan task {task_id} launched successfully.")
        gmp.disconnect()
    except Exception as e:
        logger.error(f"Failed to launch scan task {task_id}: {e}")

@router.get("", response_model=List[ScanResponse])
def list_scans(gmp=Depends(get_gmp_session)):
    try:
        res = gmp.get_tasks()
        scans = []
        for t in res.findall("task"):
            target = t.find("target")
            scans.append({
                "id": t.get("id"),
                "name": t.findtext("name", default=""),
                "target_id": target.get("id") if target is not None else "",
                "status": t.find("status").text if t.find("status") is not None else "Unknown"
            })
        return scans
    except GvmError as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("", response_model=ScanResponse)
def create_scan(scan: ScanCreate, background_tasks: BackgroundTasks, gmp=Depends(get_gmp_session)):
    try:
        metadata = fetch_and_cache_metadata(gmp)
        config_id = metadata.get("config_id")
        scanner_id = metadata.get("scanner_id")

        if not config_id or not scanner_id:
            raise HTTPException(status_code=500, detail="Default config or scanner ID not found")

        res = gmp.create_task(
            name=scan.name,
            config_id=config_id,
            target_id=scan.target_id,
            scanner_id=scanner_id
        )
        task_id = res.get("id")

        # Launch the scan asynchronously
        background_tasks.add_task(background_scan_launcher, task_id, None)

        return {"id": task_id, "name": scan.name, "target_id": scan.target_id, "status": "Requested"}
    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.get("/{scan_id}/status", response_model=ScanStatusResponse)
def get_scan_status(scan_id: str, gmp=Depends(get_gmp_session)):
    try:
        res = gmp.get_task(task_id=scan_id)
        task = res.find("task")
        if task is None:
            raise HTTPException(status_code=404, detail="Task not found")

        status = task.findtext("status", default="Unknown")
        progress = task.findtext("progress", default="-1")
        if progress == "-1" and status == "Done":
             progress = "100"
        
        # attempt to get start/end times if available from last report
        last_report = task.find("last_report/report")
        start_time = None
        end_time = None
        if last_report is not None:
             start_time = last_report.findtext("scan_start", default="")
             end_time = last_report.findtext("scan_end", default="")

        return {
             "id": scan_id,
             "status": status,
             "progress": int(progress) if progress.isdigit() else 0,
             "start_time": start_time or None,
             "end_time": end_time or None
        }
    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))
