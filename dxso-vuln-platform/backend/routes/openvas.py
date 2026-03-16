from fastapi import APIRouter, Depends, HTTPException
from openvas_client import get_gmp_session
from gvm.errors import GvmError

router = APIRouter()

@router.get("/version")
def get_version(gmp=Depends(get_gmp_session)):
    try:
        res = gmp.get_version()
        return {"version": res.findtext("version", default="Unknown")}
    except GvmError as e:
        raise HTTPException(status_code=500, detail=str(e))
