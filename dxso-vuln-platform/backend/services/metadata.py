import logging
from openvas_client import client_manager
from gvm.errors import GvmError

logger = logging.getLogger(__name__)

def fetch_and_cache_metadata(gmp):
    """
    Fetches default Scanner ID, Port List ID, and 'Full and Fast' Config ID
    from OpenVAS, and caches them in the client manager.
    """
    cached = client_manager.get_cached_metadata()
    if cached["scanner_id"] and cached["port_list_id"] and cached["config_id"]:
        return cached

    scanner_id = cached["scanner_id"]
    port_list_id = cached["port_list_id"]
    config_id = cached["config_id"]

    try:
        if not scanner_id:
            res = gmp.get_scanners()
            for scanner in res.findall("scanner"):
                if scanner.find("name").text == "OpenVAS Default":
                    scanner_id = scanner.get("id")
                    break

        if not port_list_id:
            res = gmp.get_port_lists()
            for pl in res.findall("port_list"):
                if pl.find("name").text == "All IANA assigned TCP":
                    port_list_id = pl.get("id")
                    break
            if not port_list_id:
                # fallback
                port_list_id = res.find("port_list").get("id")

        if not config_id:
            res = gmp.get_scan_configs()
            for config in res.findall("config"):
                if "Full and fast" in config.find("name").text:
                    config_id = config.get("id")
                    break

        client_manager.set_cached_metadata(scanner_id, port_list_id, config_id)
        logger.info(f"Metadata cached: scanner_id={scanner_id}, port_list_id={port_list_id}, config_id={config_id}")
    except GvmError as e:
        logger.error(f"Error fetching metadata: {e}")

    return {
        "scanner_id": scanner_id,
        "port_list_id": port_list_id,
        "config_id": config_id
    }
