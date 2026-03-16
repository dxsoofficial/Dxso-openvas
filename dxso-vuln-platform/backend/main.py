from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings

from routes import openvas, dashboard, targets, assets, scans, vulnerabilities, reports

app = FastAPI(
    title="DXSO Security Platform API",
    description="Backend API to interact with OpenVAS engine",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(openvas.router, prefix="/api/openvas", tags=["OpenVAS"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(targets.router, prefix="/api/targets", tags=["Targets"])
app.include_router(assets.router, prefix="/api/assets", tags=["Assets"])
app.include_router(scans.router, prefix="/api/scans", tags=["Scans"])
app.include_router(vulnerabilities.router, prefix="/api/vulnerabilities", tags=["Vulnerabilities"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

@app.get("/health")
def health_check():
    return {"status": "ok"}
