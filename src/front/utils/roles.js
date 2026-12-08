// roles.js — the 3 roles. Same values as Role in models/base.py.
export const ROLES = {
  MANAGER: "manager",
  AGENT: "transfer_agent",
  CASHIER: "cashier",
};

export const ROLE_LABELS = {
  manager: "Manager",
  transfer_agent: "Money transfer agent",
  cashier: "Sales cashier",
};

// Where each role lands after signing in.
export const ROLE_HOME = {
  manager: "/overview",
  transfer_agent: "/transfer/today/close",
  cashier: "/register/today",
};

export const DEPARTMENT_LABELS = {
  sales_register: "Sales register",
  money_transfer: "Money transfer",
};
