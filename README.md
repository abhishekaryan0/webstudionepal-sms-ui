# Revox Telecom – Enterprise Wholesale SMS Gateway & Switching Control Center

> **Tagline:** Wholesale SMS Connectivity & Switching  
> **Platform Version:** v2.6.0-NOC  
> **Frontend Stack:** Next.js 14/15/16 (App Router), TypeScript, Tailwind CSS, Lucide React, Recharts, Sonner  

Revox Telecom is an enterprise-grade Super Admin Dashboard built for managing telecom wholesale operations, wholesale SMS gateways, aggregators, and SMS switching engines.

---

## 1. Architectural Highlights

### Downstream Ingress (Customer Gateway Systems)
Our platform connects downstream SMS gateway operators, EJOIN EIMS nodes, Kannel boxes, Jasmin SMPP servers, and wholesale aggregators using:
- **SMPP Protocol (Port 2775):** High-throughput binary socket daemons supporting `bind_transmitter`, `bind_receiver`, and `bind_transceiver` (SMPP v3.4).
- **HTTP REST API (Port 443):** JSON/REST endpoints (`/v1/sms/send`) with sliding rate limits and HMAC/Bearer authorization.

### Switching & Core Routing Engine
- **Visual 7-Stage Pipeline Console:** Downstream Ingress &rarr; Auth & Security &rarr; Validation & Encoding &rarr; Message ID Generation &rarr; Dynamic Routing / LCR &rarr; Supplier Dispatch &rarr; DLR Processing & Downstream Callback.
- **Bi-Directional 3-Way Message ID Mapping:** Reconciles Customer Reference (`CLI-xxxx`) &harr; Revox Telecom Internal ID (`RT-xxxx`) &harr; Upstream Nepal Provider ID (`NP-xxxx`).

### Upstream Carrier Egress
- **Nepal SMS Provider (Primary):** High-throughput HTTP API v2 (`https://api.nepalsms.net/v2/sms/bulk`) with automated failover and sub-40ms latency.
- **International Transit Carriers:** Global SMPP Tier-1 and regional carrier transit routes with weighted priority trees.

---

## 2. Main Navigation Structure

### A. Operations Overview
- **Dashboard (`/`):** Real-time operational KPI cards, 24-hr traffic area chart, protocol distribution, supplier health matrix, and live message stream.
- **Live Traffic Monitor (`/traffic-monitor`):** High-frequency 5-second waveform scope, TPS ticker, and mock ingress simulation.
- **System Health (`/system-health`):** Socket daemons, CPU/RAM load, database connection pool, and queue latencies.
- **Network Overview (`/network-overview`):** Three-tier network topology diagram (Downstream &harr; Hub &harr; Upstream).

### B. Customer Management
- **Customers (`/customers`):** Provisioning, search, protocol filters, max TPS, credit limits, and account status toggles.
- **Customer Details (`/customers/[id]`):** 11 dedicated functional tabs (Overview, Connectivity, SMPP Accounts, HTTP Accounts, Active Sessions, Routing, Pricing, SMS Traffic, Delivery Reports, Wallet & Transactions, Logs).
- **Customer Connections (`/customer-connections`):** Downstream client peering matrix.
- **SMPP Accounts (`/smpp-accounts`):** System ID provisioning, transceiver binds, and IP whitelists.
- **HTTP API Accounts (`/http-accounts`):** Key generation, masked secret display, and rotation.
- **Active Sessions (`/sessions`):** Live SMPP port 2775 binds with manual session disconnect simulation.
- **Customer IP Whitelist (`/ip-whitelist`):** Firewall filter rules and subnet authorization.

### C. Supplier Management
- **Suppliers (`/suppliers`):** Upstream SMS providers, endpoints, protocols, balance, and ping heartbeat test.
- **Supplier Details (`/suppliers/[id]`):** 9 functional tabs (Overview, Connectivity, API Config, Traffic, Message Logs, DLR, Pricing, Balance, Error Logs).
- **Supplier Connections (`/supplier-connections`):** Peering topology and latency monitoring.
- **Supplier API Accounts (`/supplier-api-accounts`):** Authentication headers and endpoints.
- **Supplier SMPP (`/supplier-smpp`):** Outbound SMPP transceiver sessions.
- **Supplier Balance (`/supplier-balance`):** Prepaid carrier deposits and threshold warnings.
- **Supplier Health (`/supplier-health`):** Quality matrix and uptime tracking.

### D. SMS Switching
- **Switching Engine (`/switching`):** Visual 7-stage interactive pipeline flow and stage statistics.
- **SMS Traffic (`/traffic`):** Deep packet inspection CDR table with advanced filters and Message Detail Drawer.
- **Message Search (`/message-search`):** Search by content, sender ID, and MSISDN.
- **Message ID Mapping (`/message-mapping`):** 3-way correlation lookup between internal `RT-xxxx` and upstream `NP-xxxx`.
- **Routing Management (`/routing`):** Prefix rules, priority order, and gross margin calculations.
- **Route Groups (`/route-groups`):** Priority trees (Nepal Premium, Global Transit) with priority toggle switches.
- **Routing Rules (`/routing-rules`):** Country, customer-specific, and operator rules.
- **Failover Config (`/failover`):** Automated circuit breaker policies.

### E. Delivery Management
- **Delivery Reports (`/dlr`):** Normalized DLR statistics (DELIVRD, UNDELIV, PENDING, EXPIRED).
- **DLR Logs (`/dlr-logs`):** Raw carrier receipts.
- **DLR Callbacks (`/dlr-callbacks`):** Customer webhook dispatch vs. SMPP `deliver_sm` streaming.
- **Failed Messages (`/failed-messages`):** Audit rejected messages and error codes.
- **Pending Messages (`/pending-messages`):** In-flight buffered queue.

### F. Commercial Management
- **Customer Pricing (`/client-pricing`):** Tariff rate deck by customer and destination.
- **Supplier Pricing (`/supplier-pricing`):** Carrier buy rates.
- **Customer Wallets (`/wallets`):** Prepayment balances, credit limits, and interactive adjustment modal.
- **Credit Management (`/credit-management`):** Exposure limits and risk assessment.
- **Transactions (`/transactions`):** Audited financial ledger.
- **Invoices (`/invoices`):** Billing statements and PDF generation.
- **Revenue & Profit (`/revenue-profit`):** Financial margin analytics.

### G. Monitoring & Security
- **API Logs (`/api-logs`):** REST ingress payload and status logs.
- **SMPP Logs (`/smpp-logs`):** Protocol PDU command stream.
- **Supplier Request Logs (`/supplier-request-logs`):** Outbound carrier dispatches.
- **System Events (`/system-events`):** NOC operational event feed.
- **Audit Logs (`/audit-logs`):** Super Admin change trail.
- **Fraud Monitoring (`/fraud-monitoring`):** Spam patterns, TPS surges, and unauthorized IP blocking.

### H. System Configuration
- **Admin Users (`/admin-users`):** Platform administrative credentials.
- **Roles & Permissions (`/roles-permissions`):** RBAC capabilities matrix.
- **API Configuration (`/api-configuration`):** Port 2775 and Port 443 listeners.
- **Settings (`/settings`):** Global parameters and retention timers.
- **Notifications (`/notifications`):** Email and Telegram NOC channels.

---

## 3. Running the Dashboard

```bash
cd "c:\Users\Samir Chaudhary\Desktop\project\sales-boostify"

# Start the Next.js development server
npm run dev

# Or run the optimized production server
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
