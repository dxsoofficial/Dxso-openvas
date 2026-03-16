from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List
from models.schemas import AssetResponse
from openvas_client import get_gmp_session
from gvm.errors import GvmError

router = APIRouter()

@router.get("", response_model=List[AssetResponse])
def get_assets(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    gmp=Depends(get_gmp_session)
):
    try:
        # In OpenVAS, "assets" can be derived from Hosts in the Host asset db
        # Or from targets. The easiest reliable way is to fetch results or hosts. 
        first = (page - 1) * limit + 1
        filter_str = f"first={first} rows={limit}"
        
        # Depending on GVM version, get_hosts might be available
        # If not, fallback to get_targets and parse hosts
        # Let's try get_assets or get_hosts, if they exist
        assets = []
        try:
            res = gmp.get_assets(asset_type="host", filter_string=filter_str)
            for asset in res.findall("asset"):
                 host_ip = asset.findtext("name", default="Unknown")
                 hostname = asset.findtext("hostname", default=None)
                 os_str = asset.findtext("os", default=None)
                 assets.append(AssetResponse(
                     ip=host_ip,
                     hostname=hostname,
                     os=os_str,
                     open_ports=[] # Ports might require more complex queries
                 ))
        except Exception:
             # Fallback to get_targets
             res = gmp.get_targets(filter_string=filter_str)
             for t in res.findall("target"):
                 hosts_str = t.findtext("hosts", default="")
                 # If comma separated
                 for h in hosts_str.split(","):
                     h = h.strip()
                     if h:
                         assets.append(AssetResponse(ip=h, hostname=None, os=None, open_ports=[]))

        return assets

    except GvmError as e:
         raise HTTPException(status_code=500, detail=str(e))
