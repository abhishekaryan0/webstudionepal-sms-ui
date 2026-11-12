export type ConnectionType = "SMPP" | "HTTP" | "Both";
export type AccountStatus = "Active" | "Suspended" | "Pending" | "Rate Limited" | "Offline" | "Revoked";
export type BindType = "Transmitter" | "Receiver" | "Transceiver";
export type DeliveryStatus = "DELIVRD" | "UNDELIV" | "EXPIRED" | "PENDING" | "REJECTD";
export type SubmissionStatus = "Accepted" | "Submitted" | "Rejected" | "Buffered";

export interface Customer {
  id: string; // e.g. CUST-101
  name: string; // Company name
  platformName: string; // e.g. EJOIN EIMS v4.2
  code: string; // e.g. NEPAL_GW
  country: string;
  contactPerson: string;
  email: string;
  phone: string;
  currency: string;
  connectionType: ConnectionType;
  maxTps: number;
  currentTps: number;
  totalSms: number;
  balance: number;
  creditLimit: number;
  status: AccountStatus;
  allowedDestinations: string[];
  activeSmppSessions: number;
  createdAt: string;
}

export interface SmppAccount {
  id: string;
  systemId: string;
  customerId: string;
  customerName: string;
  host: string;
  port: number;
  bindType: BindType;
  maxSessions: number;
  activeSessions: number;
  tpsLimit: number;
  allowedIps: string[];
  allowedSenderIds: string[];
  allowedDestinations: string[];
  lastConnected: string;
  status: "Active" | "Suspended" | "Offline";
}

export interface SmppSession {
  id: string;
  sessionId: string;
  customerId: string;
  customerName: string;
  systemId: string;
  remoteIp: string;
  bindType: BindType;
  connectedAt: string;
  lastActivity: string;
  messagesSubmitted: number;
  currentTps: number;
  status: "Bound" | "Idle" | "Disconnecting" | "Disconnected";
}

export interface HttpAccount {
  id: string;
  customerId: string;
  customerName: string;
  username: string;
  apiKey: string;
  endpoint: string;
  requestCount: number;
  smsCount: number;
  tpsLimit: number;
  ipWhitelist: string[];
  callbackUrl: string;
  lastRequest: string;
  status: "Active" | "Revoked" | "Suspended";
}

export interface Supplier {
  id: string; // e.g. SUP-NP-01
  name: string;
  country: string;
  protocol: "HTTP" | "SMPP";
  endpoint: string;
  connectionStatus: "Connected" | "Degraded" | "Disconnected" | "Testing";
  currentTps: number;
  dailyTraffic: number;
  deliverySuccessRate: number;
  balance: number;
  costPerSms: number;
  currency: string;
  apiBaseUrl: string;
  sendEndpoint: string;
  dlrCallbackUrl: string;
  authType: "Bearer" | "Basic" | "ApiKey" | "SMPP_Credentials";
  username: string;
  apiKey: string;
  defaultSenderId: string;
  tpsLimit: number;
  timeoutMs: number;
  retryCount: number;
  status: "Active" | "Maintenance" | "Disabled";
  latencyMs: number;
}

export interface SmsMessage {
  internalMessageId: string; // e.g. SB-100001
  customerMessageRef: string; // e.g. CLI-EJOIN-99412
  customerId: string;
  customerName: string;
  sourceIp: string;
  connectionType: "SMPP" | "HTTP";
  senderId: string;
  destinationNumber: string;
  country: string;
  operator: string;
  messageContent: string;
  supplierId: string;
  supplierName: string;
  supplierMessageId: string; // e.g. NP-987654
  routeId: string;
  routeName: string;
  segments: number;
  cost: number;
  sellingPrice: number;
  submissionStatus: SubmissionStatus;
  deliveryStatus: DeliveryStatus;
  submissionTime: string;
  deliveryTime?: string;
  dlrReceivedTime?: string;
  supplierResponseCode: string;
  supplierResponseLatencyMs: number;
  customerCallbackStatus: "Sent" | "Pending" | "Failed" | "N/A";
}

export interface RouteGroup {
  id: string;
  name: string;
  country: string;
  description: string;
  suppliers: {
    supplierId: string;
    supplierName: string;
    priority: number;
    weight: number;
    cost: number;
    enabled: boolean;
  }[];
  status: "Active" | "Disabled";
}

export interface RoutingRule {
  id: string;
  name: string;
  type: "Customer-Specific" | "Country-Based" | "Operator-Based" | "Lowest-Cost" | "Priority" | "Failover";
  condition: string;
  targetSupplier: string;
  cost: number;
  sellingRate: number;
  priority: number;
  tpsLimit: number;
  status: "Active" | "Disabled";
}

export interface DlrRecord {
  id: string;
  internalMessageId: string;
  supplierMessageId: string;
  customerId: string;
  customerName: string;
  supplierId: string;
  supplierName: string;
  destination: string;
  supplierStatus: string;
  normalizedStatus: DeliveryStatus;
  dlrReceivedTime: string;
  customerNotificationType: "HTTP Callback" | "SMPP deliver_sm";
  customerNotificationStatus: "Acknowledged" | "Queued" | "Failed";
}

export interface CustomerWallet {
  customerId: string;
  customerName: string;
  balance: number;
  creditLimit: number;
  creditUsed: number;
  currency: string;
  lastTransaction: string;
  status: "Healthy" | "Low Balance" | "Exceeded" | "Frozen";
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  type: "Credit Deposit" | "Traffic Deduction" | "Credit Limit Adjustment" | "Refund";
  amount: number;
  balanceAfter: number;
  reference: string;
  description: string;
  timestamp: string;
  performedBy: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  period: string;
  smsVolume: number;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
  dueDate: string;
  generatedDate: string;
}

export interface CustomerPricing {
  id: string;
  customerId: string;
  customerName: string;
  country: string;
  operator: string;
  trafficType: "Transactional / OTP" | "Promotional" | "Wholesale Direct";
  ratePerSms: number;
  currency: string;
  updatedAt: string;
}

export interface SupplierPricing {
  id: string;
  supplierId: string;
  supplierName: string;
  country: string;
  operator: string;
  trafficType: "Transactional / OTP" | "Promotional" | "Wholesale Direct";
  costPerSms: number;
  currency: string;
  updatedAt: string;
}

export interface SmppLog {
  id: string;
  timestamp: string;
  systemId: string;
  customerId: string;
  command: "bind_transceiver" | "submit_sm" | "submit_sm_resp" | "deliver_sm" | "enquire_link" | "unbind";
  sequenceNumber: number;
  commandStatus: string;
  remoteIp: string;
  details: string;
}

export interface ApiLog {
  id: string;
  timestamp: string;
  customerId: string;
  customerName: string;
  endpoint: string;
  method: "POST" | "GET";
  statusCode: number;
  latencyMs: number;
  ip: string;
  requestPayload: string;
  responsePayload: string;
}

export interface SupplierRequestLog {
  id: string;
  timestamp: string;
  supplierId: string;
  supplierName: string;
  method: string;
  endpoint: string;
  statusCode: number;
  latencyMs: number;
  messageCount: number;
  status: "Success" | "Timeout" | "Error";
}

export interface SystemEvent {
  id: string;
  timestamp: string;
  category: "SMPP" | "HTTP" | "Routing" | "Supplier" | "Security" | "Billing";
  severity: "Info" | "Warning" | "Error" | "Critical";
  title: string;
  description: string;
  actor?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminUser: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: string;
  ipAddress: string;
}

export interface FraudAlert {
  id: string;
  timestamp: string;
  customerId: string;
  customerName: string;
  ruleTriggered: string;
  type: "TPS Spike" | "High Failure Rate" | "Spam Destination Pattern" | "Unauthorized IP";
  riskScore: number;
  status: "Flagged" | "Investigating" | "Resolved" | "Blocked";
  destinationSample: string;
}
