# Lansub Industrial Digital Twin & Sovereign SLM — Deployment Guide

## 1. Architecture Overview

- **Frontend & BFF**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lenis Smooth Scroll
- **3D WebGL Digital Twin**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **IIoT Connector Layer**: `server/iiot-gateway/connectors.ts` (OPC UA, Modbus TCP, MQTT-over-WebSocket, Siemens S7, Historian adapters)
- **Database Schema**: `db/schema.sql` (PostgreSQL 16 + TimescaleDB + pgvector)
- **Sovereign SLM**: Air-gapped RAG endpoint `/api/slm/query` designed to connect to local `vLLM` / `llama.cpp` inference nodes with 0.00% external cloud egress

---

## 2. Docker Container Deployment

Build and run the Next.js standalone production container (`Dockerfile`, `docker-compose.yml`):

```bash
# Start web platform & 3D Digital Twin on http://localhost:3000
docker compose up --build -d

# Or include optional PostgreSQL 16 + TimescaleDB + pgvector (`db/schema.sql`)
docker compose --profile full up --build -d

# Standalone Docker CLI build/run
docker build -t lansub-digital-twin .
docker run -d -p 3000:3000 --name lansub-web lansub-digital-twin
```

### Enquiry & Briefing Mail Configuration (`info@lansub.com`)
Copy `.env.example` to `.env` before running Docker Compose so `POST /api/briefing` dispatches enquiries directly via SMTP (or Resend):

```bash
cp .env.example .env
# Fill in SMTP_HOST, SMTP_USER, SMTP_PASS (BRIEFING_TO_EMAIL defaults to info@lansub.com)
docker compose up --build -d
```

---

## 3. Azure Container Apps & GitHub Actions CI/CD

The workflow in `.github/workflows/azure-deploy.yml` runs `npm run typecheck && npm run lint` on pushes and PRs to `main`, then builds `Dockerfile` into Azure Container Registry (ACR) and deploys the Next.js standalone container on port `3000` to Azure Container Apps on every push to `main`.

### A. One-Time Azure Provisioning
```bash
az login

# 1. Create Resource Group & Azure Container Registry
az group create --name lansub-rg --location centralindia
az acr create --resource-group lansub-rg --name lansubacr --sku Basic --admin-enabled true

# 2. Initial Container App bootstrap (port 3000, external HTTPS ingress)
az containerapp up \
  --name lansub-web \
  --resource-group lansub-rg \
  --location centralindia \
  --source . \
  --ingress external \
  --target-port 3000

# 3. Create Microsoft Entra App & Federated OIDC Credential for GitHub Actions
APP_ID=$(az ad app create --display-name "lansub-github-deploy" --query appId -o tsv)
az ad sp create --id "$APP_ID"
SUB_ID=$(az account show --query id -o tsv)
az role assignment create --assignee "$APP_ID" --role Contributor --scope "/subscriptions/$SUB_ID/resourceGroups/lansub-rg"
az ad app federated-credential create --id "$APP_ID" --parameters '{
  "name": "github-main",
  "issuer": "https://token.actions.githubusercontent.com",
  "subject": "repo:KARTHIKANSU/lansub_website:ref:refs/heads/main",
  "audiences": ["api://AzureADTokenExchange"]
}'
```

### B. Required GitHub Repository Secrets (`Settings -> Secrets and variables -> Actions`)
- `AZURE_CLIENT_ID`: Application (`clientId`) of the Entra app above
- `AZURE_TENANT_ID`: `az account show --query tenantId -o tsv`
- `AZURE_SUBSCRIPTION_ID`: `az account show --query id -o tsv`
- `AZURE_RESOURCE_GROUP`: e.g. `lansub-rg`
- `AZURE_ACR_NAME`: e.g. `lansubacr` (registry name without `.azurecr.io`)
- `AZURE_CONTAINER_APP_NAME`: e.g. `lansub-web`
- `SMTP_PASS`: Microsoft 365 password / App Password for `info@lansub.com` (optional if using `RESEND_API_KEY`)
- `RESEND_API_KEY`: Resend HTTP API key (optional fallback if SMTP is unset)

---

## 4. Local Development & Verification

```bash
npm install
npm run typecheck
npm run lint
npm run build
npm run start
```

Open `http://localhost:3000`:
- `/` — Lansub Technologies Enterprise Platform Homepage (legacy turbine/satellite 3D animation removed)
- `/platforms/digital-twin` — Oil & Gas Industrial Digital Twin & Sovereign SLM Workspace

---

## 5. Production On-Premise / Air-Gapped Deployment

### A. Database Provisioning
1. Provision PostgreSQL 16 with `timescaledb` and `pgvector` extensions enabled.
2. Apply `db/schema.sql`:
   ```bash
   psql "$DATABASE_URL" -f db/schema.sql
   ```

### B. Sovereign SLM Inference Node (Zero-Egress)
1. Deploy quantized `Lansub-SLM-14B` (AWQ/GGUF) on local GPU node via `vLLM` OpenAI-compatible internal endpoint (e.g., `http://10.20.10.5:8000/v1`).
2. Index P&IDs, SOPs, LOTO manuals, and inspection reports into `rag_documents` using a local embedding service.
3. Enforce RBAC filtering (`Operator`, `HSE Officer`, `Reliability Engineer`, `Plant Director`) at query time.

### C. Live Plant IIoT Integration
1. Deploy `server/iiot-gateway/` behind an IEC 62443 unidirectional data diode / DMZ.
2. Configure `OpcUaConnectorConfig`, `ModbusTcpConnectorConfig`, `MqttBrokerConfig`, or `SiemensS7Config`.
3. Never grant the SLM or Web UI write-access to safety PLCs or SIS emergency interlocks.
