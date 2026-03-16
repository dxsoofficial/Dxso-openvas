import logging
from gvm.connections import TLSConnection
from gvm.protocols.gmp import Gmp
from gvm.transforms import EtreeTransform
from config import settings

logger = logging.getLogger(__name__)

class OpenVASClientManager:
    """
    Manages connection to the OpenVAS scanner.
    We return a fresh GMP authenticated session on yield.
    """
    def __init__(self):
        self.host = settings.OPENVAS_HOST
        self.port = settings.OPENVAS_PORT
        self.username = settings.OPENVAS_USERNAME
        self.password = settings.OPENVAS_PASSWORD

        # Simple metadata cache
        self._default_scanner_id = None
        self._default_port_list_id = None
        self._full_fast_config_id = None

    def get_gmp(self):
        """Returns an authenticated GMP instance."""
        connection = TLSConnection(hostname=self.host, port=self.port)
        transform = EtreeTransform()
        gmp = Gmp(connection=connection, transform=transform)
        # In recent generic Gmp we must acquire the negotiated version
        gmp_manager = gmp.determine_supported_gmp()
        gmp_manager.authenticate(self.username, self.password)
        return gmp_manager

    def get_cached_metadata(self):
        return {
            "scanner_id": self._default_scanner_id,
            "port_list_id": self._default_port_list_id,
            "config_id": self._full_fast_config_id
        }

    def set_cached_metadata(self, scanner_id, port_list_id, config_id):
        self._default_scanner_id = scanner_id
        self._default_port_list_id = port_list_id
        self._full_fast_config_id = config_id

client_manager = OpenVASClientManager()

def get_gmp_session():
    gmp = client_manager.get_gmp()
    try:
        yield gmp
    finally:
        # disconnect if possible, though context manager is better
        try:
            gmp.disconnect()
        except Exception:
            pass
