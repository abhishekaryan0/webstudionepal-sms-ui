"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  Customer,
  SmppAccount,
  SmppSession,
  HttpAccount,
  Supplier,
  SmsMessage,
  RouteGroup,
  RoutingRule,
  DlrRecord,
  CustomerWallet,
  Transaction,
  Invoice,
  CustomerPricing,
  SupplierPricing,
  SmppLog,
  ApiLog,
  SupplierRequestLog,
  SystemEvent,
  AuditLog,
  FraudAlert,
} from "@/types";
import {
  INITIAL_CUSTOMERS,
  INITIAL_SMPP_ACCOUNTS,
  INITIAL_SMPP_SESSIONS,
  INITIAL_HTTP_ACCOUNTS,
  INITIAL_SUPPLIERS,
  INITIAL_MESSAGES,
  INITIAL_ROUTE_GROUPS,
  INITIAL_ROUTING_RULES,
  INITIAL_DLR_RECORDS,
  INITIAL_WALLETS,
  INITIAL_TRANSACTIONS,
  INITIAL_INVOICES,
  INITIAL_CUSTOMER_PRICING,
  INITIAL_SUPPLIER_PRICING,
  INITIAL_SMPP_LOGS,
  INITIAL_API_LOGS,
  INITIAL_SUPPLIER_REQUEST_LOGS,
  INITIAL_SYSTEM_EVENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_FRAUD_ALERTS,
} from "./index";

interface AppContextType {
  customers: Customer[];
  smppAccounts: SmppAccount[];
  smppSessions: SmppSession[];
  httpAccounts: HttpAccount[];
  suppliers: Supplier[];
  messages: SmsMessage[];
  routeGroups: RouteGroup[];
  routingRules: RoutingRule[];
  dlrRecords: DlrRecord[];
  wallets: CustomerWallet[];
  transactions: Transaction[];
  invoices: Invoice[];
  customerPricing: CustomerPricing[];
  supplierPricing: SupplierPricing[];
  smppLogs: SmppLog[];
  apiLogs: ApiLog[];
  supplierRequestLogs: SupplierRequestLog[];
  systemEvents: SystemEvent[];
  auditLogs: AuditLog[];
  fraudAlerts: FraudAlert[];
  
  // Real-time operations
  addCustomer: (cust: Omit<Customer, "id" | "currentTps" | "totalSms" | "activeSmppSessions" | "createdAt">) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addSmppAccount: (account: Omit<SmppAccount, "id" | "lastConnected">) => void;
  disconnectSmppSession: (sessionId: string) => void;
  addHttpAccount: (account: Omit<HttpAccount, "id" | "requestCount" | "smsCount" | "lastRequest">) => void;
  regenerateApiKey: (id: string) => string;
  toggleHttpAccountStatus: (id: string) => void;
  addSupplier: (supplier: Omit<Supplier, "id" | "currentTps" | "dailyTraffic" | "deliverySuccessRate" | "latencyMs">) => void;
  testSupplierConnection: (id: string) => Promise<{ latency: number; status: string }>;
  adjustWalletBalance: (customerId: string, amount: number, type: "Credit Deposit" | "Traffic Deduction" | "Credit Limit Adjustment", description: string) => void;
  toggleRouteSupplier: (groupId: string, supplierId: string) => void;
  updateRoutePriority: (groupId: string, supplierId: string, priority: number) => void;
  addRoutingRule: (rule: Omit<RoutingRule, "id">) => void;
  simulateIncomingTraffic: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [smppAccounts, setSmppAccounts] = useState<SmppAccount[]>(INITIAL_SMPP_ACCOUNTS);
  const [smppSessions, setSmppSessions] = useState<SmppSession[]>(INITIAL_SMPP_SESSIONS);
  const [httpAccounts, setHttpAccounts] = useState<HttpAccount[]>(INITIAL_HTTP_ACCOUNTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [messages, setMessages] = useState<SmsMessage[]>(INITIAL_MESSAGES);
  const [routeGroups, setRouteGroups] = useState<RouteGroup[]>(INITIAL_ROUTE_GROUPS);
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>(INITIAL_ROUTING_RULES);
  const [dlrRecords, setDlrRecords] = useState<DlrRecord[]>(INITIAL_DLR_RECORDS);
  const [wallets, setWallets] = useState<CustomerWallet[]>(INITIAL_WALLETS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [customerPricing, setCustomerPricing] = useState<CustomerPricing[]>(INITIAL_CUSTOMER_PRICING);
  const [supplierPricing, setSupplierPricing] = useState<SupplierPricing[]>(INITIAL_SUPPLIER_PRICING);
  const [smppLogs, setSmppLogs] = useState<SmppLog[]>(INITIAL_SMPP_LOGS);
  const [apiLogs, setApiLogs] = useState<ApiLog[]>(INITIAL_API_LOGS);
  const [supplierRequestLogs, setSupplierRequestLogs] = useState<SupplierRequestLog[]>(INITIAL_SUPPLIER_REQUEST_LOGS);
  const [systemEvents, setSystemEvents] = useState<SystemEvent[]>(INITIAL_SYSTEM_EVENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>(INITIAL_FRAUD_ALERTS);

  // Add customer
  const addCustomer = (custData: Omit<Customer, "id" | "currentTps" | "totalSms" | "activeSmppSessions" | "createdAt">) => {
    const newId = `CUST-${100 + customers.length + 1}`;
    const newCust: Customer = {
      ...custData,
      id: newId,
      currentTps: 0,
      totalSms: 0,
      activeSmppSessions: 0,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCust, ...prev]);

    // Also initialize customer wallet
    const newWallet: CustomerWallet = {
      customerId: newId,
      customerName: newCust.name,
      balance: newCust.balance,
      creditLimit: newCust.creditLimit,
      creditUsed: 0,
      currency: newCust.currency,
      lastTransaction: new Date().toISOString(),
      status: "Healthy",
    };
    setWallets((prev) => [newWallet, ...prev]);

    // Add Audit Log
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "CREATE_CUSTOMER",
        resourceType: "Customer",
        resourceId: newId,
        details: `Created new wholesale client ${newCust.name} (${newCust.code})`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Update customer
  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  // Disconnect SMPP session
  const disconnectSmppSession = (sessionId: string) => {
    const session = smppSessions.find((s) => s.sessionId === sessionId);
    if (!session) return;

    setSmppSessions((prev) =>
      prev.map((s) =>
        s.sessionId === sessionId
          ? { ...s, status: "Disconnected", currentTps: 0 }
          : s
      )
    );

    // Update customer's active session count and TPS
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === session.customerId) {
          const newSessions = Math.max(0, c.activeSmppSessions - 1);
          const newTps = Math.max(0, c.currentTps - session.currentTps);
          return { ...c, activeSmppSessions: newSessions, currentTps: newTps };
        }
        return c;
      })
    );

    // Add System Event
    setSystemEvents((prev) => [
      {
        id: `EVT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        category: "SMPP",
        severity: "Warning",
        title: "SMPP session disconnected manually",
        description: `Session ${sessionId} (${session.systemId}) disconnected by Super Admin console.`,
      },
      ...prev,
    ]);

    // Add Audit Log
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "DISCONNECT_SMPP_SESSION",
        resourceType: "SmppSession",
        resourceId: sessionId,
        details: `Manually terminated SMPP bind session ${sessionId} for ${session.customerName}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Add SMPP Account
  const addSmppAccount = (accountData: Omit<SmppAccount, "id" | "lastConnected">) => {
    const newId = `SMPP-ACT-${200 + smppAccounts.length + 1}`;
    const newAct: SmppAccount = {
      ...accountData,
      id: newId,
      lastConnected: "Never",
    };
    setSmppAccounts((prev) => [newAct, ...prev]);

    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "CREATE_SMPP_ACCOUNT",
        resourceType: "SmppAccount",
        resourceId: newId,
        details: `Provisioned SMPP System ID ${newAct.systemId} for customer ${newAct.customerName}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Add HTTP Account
  const addHttpAccount = (accountData: Omit<HttpAccount, "id" | "requestCount" | "smsCount" | "lastRequest">) => {
    const newId = `HTTP-ACT-${300 + httpAccounts.length + 1}`;
    const newAct: HttpAccount = {
      ...accountData,
      id: newId,
      requestCount: 0,
      smsCount: 0,
      lastRequest: "Never",
    };
    setHttpAccounts((prev) => [newAct, ...prev]);

    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "CREATE_HTTP_ACCOUNT",
        resourceType: "HttpAccount",
        resourceId: newId,
        details: `Provisioned HTTP API username ${newAct.username} for ${newAct.customerName}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Regenerate API Key
  const regenerateApiKey = (id: string): string => {
    const randomHex = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newKey = `sb_live_${randomHex}`;
    setHttpAccounts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, apiKey: newKey } : a))
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "REGENERATE_API_KEY",
        resourceType: "HttpAccount",
        resourceId: id,
        details: `Regenerated API secret key for HTTP account ${id}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
    return newKey;
  };

  // Toggle HTTP account status
  const toggleHttpAccountStatus = (id: string) => {
    setHttpAccounts((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const nextStatus = a.status === "Active" ? "Suspended" : "Active";
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );
  };

  // Add supplier
  const addSupplier = (supplierData: Omit<Supplier, "id" | "currentTps" | "dailyTraffic" | "deliverySuccessRate" | "latencyMs">) => {
    const newId = `SUP-GW-${10 + suppliers.length + 1}`;
    const newSup: Supplier = {
      ...supplierData,
      id: newId,
      currentTps: 0,
      dailyTraffic: 0,
      deliverySuccessRate: 99.0,
      latencyMs: 45,
    };
    setSuppliers((prev) => [newSup, ...prev]);

    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "CREATE_SUPPLIER",
        resourceType: "Supplier",
        resourceId: newId,
        details: `Configured new upstream SMS supplier ${newSup.name} (${newSup.protocol})`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Test supplier connection ping
  const testSupplierConnection = async (id: string): Promise<{ latency: number; status: string }> => {
    // Simulate real network ping to upstream endpoint
    const supplier = suppliers.find((s) => s.id === id);
    const mockLatency = Math.floor(Math.random() * 25) + 28; // 28 - 53ms

    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, connectionStatus: "Connected", latencyMs: mockLatency }
          : s
      )
    );

    setSystemEvents((prev) => [
      {
        id: `EVT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        category: "Supplier",
        severity: "Info",
        title: "Supplier heartbeat test succeeded",
        description: `Ping to ${supplier?.name || id} (${supplier?.endpoint}) returned 200 OK in ${mockLatency}ms.`,
      },
      ...prev,
    ]);

    return { latency: mockLatency, status: "Connected - 200 OK" };
  };

  // Adjust wallet credit
  const adjustWalletBalance = (
    customerId: string,
    amount: number,
    type: "Credit Deposit" | "Traffic Deduction" | "Credit Limit Adjustment",
    description: string
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return;

    let newBalance = customer.balance;
    let newCreditLimit = customer.creditLimit;

    if (type === "Credit Deposit") {
      newBalance += amount;
    } else if (type === "Traffic Deduction") {
      newBalance -= amount;
    } else if (type === "Credit Limit Adjustment") {
      newCreditLimit = amount;
    }

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, balance: newBalance, creditLimit: newCreditLimit }
          : c
      )
    );

    setWallets((prev) =>
      prev.map((w) =>
        w.customerId === customerId
          ? {
              ...w,
              balance: newBalance,
              creditLimit: newCreditLimit,
              creditUsed: Math.max(0, newCreditLimit - newBalance),
              lastTransaction: new Date().toISOString(),
              status: newBalance < 200 ? "Low Balance" : "Healthy",
            }
          : w
      )
    );

    const txId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
    setTransactions((prev) => [
      {
        id: txId,
        customerId,
        customerName: customer.name,
        type,
        amount,
        balanceAfter: newBalance,
        reference: `MANUAL-ADJ-${Date.now().toString().slice(-6)}`,
        description,
        timestamp: new Date().toISOString(),
        performedBy: "Super Admin (admin@salesboostify.com)",
      },
      ...prev,
    ]);

    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "WALLET_BALANCE_ADJUSTMENT",
        resourceType: "CustomerWallet",
        resourceId: customerId,
        details: `${type}: $${amount.toFixed(2)} for ${customer.name}. Reason: ${description}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Toggle route group supplier
  const toggleRouteSupplier = (groupId: string, supplierId: string) => {
    setRouteGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            suppliers: g.suppliers.map((s) =>
              s.supplierId === supplierId ? { ...s, enabled: !s.enabled } : s
            ),
          };
        }
        return g;
      })
    );
  };

  // Update route priority
  const updateRoutePriority = (groupId: string, supplierId: string, priority: number) => {
    setRouteGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            suppliers: g.suppliers.map((s) =>
              s.supplierId === supplierId ? { ...s, priority } : s
            ),
          };
        }
        return g;
      })
    );
  };

  // Add routing rule
  const addRoutingRule = (ruleData: Omit<RoutingRule, "id">) => {
    const newId = `RULE-${200 + routingRules.length + 1}`;
    const newRule: RoutingRule = { ...ruleData, id: newId };
    setRoutingRules((prev) => [newRule, ...prev]);

    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        adminUser: "superadmin@salesboostify.com",
        action: "CREATE_ROUTING_RULE",
        resourceType: "RoutingRule",
        resourceId: newId,
        details: `Created routing rule ${newRule.name} with target ${newRule.targetSupplier}`,
        ipAddress: "192.168.1.100",
      },
      ...prev,
    ]);
  };

  // Mock traffic simulator: adds a new live message to the stream
  const simulateIncomingTraffic = () => {
    const newMsgNum = 100000 + messages.length + 1;
    const internalId = `SB-${newMsgNum}`;
    const supplierMsgId = `NP-${987654 + messages.length + 1}`;
    const sampleCustomer = customers[Math.floor(Math.random() * customers.length)];
    const sampleSupplier = suppliers[0]; // Nepal SMS Provider

    const newMsg: SmsMessage = {
      internalMessageId: internalId,
      customerMessageRef: `CLI-AUTO-${Math.floor(10000 + Math.random() * 90000)}`,
      customerId: sampleCustomer.id,
      customerName: sampleCustomer.name,
      sourceIp: "103.45.67.89",
      connectionType: sampleCustomer.connectionType === "HTTP" ? "HTTP" : "SMPP",
      senderId: "BOOSTIFY",
      destinationNumber: `+977984${Math.floor(1000000 + Math.random() * 8999999)}`,
      country: "Nepal",
      operator: "NTC Nepal Telecom",
      messageContent: `Verification code: ${Math.floor(100000 + Math.random() * 900000)} for Nepal digital service.`,
      supplierId: sampleSupplier.id,
      supplierName: sampleSupplier.name,
      supplierMessageId: supplierMsgId,
      routeId: "RT-NP-PREMIUM",
      routeName: "Nepal Direct Premium Route",
      segments: 1,
      cost: 0.0092,
      sellingPrice: 0.0145,
      submissionStatus: "Accepted",
      deliveryStatus: "DELIVRD",
      submissionTime: new Date().toISOString(),
      deliveryTime: new Date(Date.now() + 2000).toISOString(),
      dlrReceivedTime: new Date(Date.now() + 3000).toISOString(),
      supplierResponseCode: "200_OK_ACCEPTED",
      supplierResponseLatencyMs: Math.floor(30 + Math.random() * 20),
      customerCallbackStatus: "Sent",
    };

    setMessages((prev) => [newMsg, ...prev.slice(0, 49)]); // keep recent 50 messages

    // Add DLR record
    setDlrRecords((prev) => [
      {
        id: `DLR-${Date.now()}`,
        internalMessageId: internalId,
        supplierMessageId: supplierMsgId,
        customerId: sampleCustomer.id,
        customerName: sampleCustomer.name,
        supplierId: sampleSupplier.id,
        supplierName: sampleSupplier.name,
        destination: newMsg.destinationNumber,
        supplierStatus: "DELIVRD",
        normalizedStatus: "DELIVRD",
        dlrReceivedTime: new Date().toISOString(),
        customerNotificationType: "SMPP deliver_sm",
        customerNotificationStatus: "Acknowledged",
      },
      ...prev,
    ]);
  };

  return (
    <AppContext.Provider
      value={{
        customers,
        smppAccounts,
        smppSessions,
        httpAccounts,
        suppliers,
        messages,
        routeGroups,
        routingRules,
        dlrRecords,
        wallets,
        transactions,
        invoices,
        customerPricing,
        supplierPricing,
        smppLogs,
        apiLogs,
        supplierRequestLogs,
        systemEvents,
        auditLogs,
        fraudAlerts,

        addCustomer,
        updateCustomer,
        addSmppAccount,
        disconnectSmppSession,
        addHttpAccount,
        regenerateApiKey,
        toggleHttpAccountStatus,
        addSupplier,
        testSupplierConnection,
        adjustWalletBalance,
        toggleRouteSupplier,
        updateRoutePriority,
        addRoutingRule,
        simulateIncomingTraffic,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
}
