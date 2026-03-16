import xml.etree.ElementTree as ET
from models.schemas import VulnerabilityResponse

def parse_report_xml(report_elem):
    """
    Parses a single `<report>` XML element returned by OpenVAS and
    extracts vulnerabilities.
    """
    vulnerabilities = []
    results = report_elem.find("report/results")
    if results is None:
        return vulnerabilities

    for result in results.findall("result"):
        name = result.findtext("name", default="Unknown")
        severity = result.findtext("severity", default="Log")
        host = result.findtext("host", default="Unknown")
        port = result.findtext("port", default="Unknown")
        description = result.findtext("description", default="")

        # Extract NVTs and CVEs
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

        # Map OpenVAS severity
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
