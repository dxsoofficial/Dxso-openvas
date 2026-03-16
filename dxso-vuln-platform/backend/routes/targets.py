from fastapi import APIRouter, Depends, HTTPException
from typing import List
from models.schemas import TargetCreate, TargetResponse
from openvas_client import get_gmp_session
from gvm.errors import GvmError

router = APIRouter()

@router.get("", response_model=List[TargetResponse])
def list_targets(gmp=Depends(get_gmp_session)):
    try:
        res = gmp.get_targets()
        targets = []
        for t in res.findall("target"):
            targets.append({
                "id": t.get("id"),
                "name": t.findtext("name", default=""),
                "hosts": t.findtext("hosts", default="")
            })
        return targets
    except GvmError as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("", response_model=TargetResponse)
def create_target(target: TargetCreate, gmp=Depends(get_gmp_session)):
    try:
        # Check if port list is cached, else pass default or use a service
        from services.metadata import fetch_and_cache_metadata
        metadata = fetch_and_cache_metadata(gmp)
        port_list_id = metadata.get("port_list_id")

        if not port_list_id:
            raise HTTPException(status_code=500, detail="Default Port List ID not found")

        # gmp.create_target(name, hosts, port_list_id)
        res = gmp.create_target(name=target.name, hosts=[target.hosts], port_list_id=port_list_id)
        target_id = res.get("id")
        return {"id": target_id, "name": target.name, "hosts": target.hosts}
    except GvmError as e:
        raise HTTPException(status_code=500, detail=str(e))
