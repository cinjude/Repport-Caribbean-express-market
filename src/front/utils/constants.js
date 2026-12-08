
export const BILLS = [100, 50, 20, 10, 5, 1];

export const BILL_NAMES = {
  100: "Hundreds",
  50: "Fifties",
  20: "Twenties",
  10: "Tens",
  5: "Fives",
  1: "Ones",
};

export const ACCESS_MATRIX = [
  {
    screen: "Manager overview",
    manager: ["full", "Full"],
    agent: ["none"],
    cashier: ["none"],
  },
  {
    screen: "Register report",
    manager: ["full", "All cashiers"],
    agent: ["none"],
    cashier: ["part", "Own only"],
  },
  {
    screen: "Transfer daily close",
    manager: ["full", "Full"],
    agent: ["full", "Full"],
    cashier: ["none"],
  },
  {
    screen: "Transfer cash count",
    manager: ["full", "Full"],
    agent: ["full", "Full"],
    cashier: ["none"],
  },
  {
    screen: "Refunds",
    manager: ["full", "Record, edit, void"],
    agent: ["part", "Record only"],
    cashier: ["none"],
  },
  {
    screen: "End-of-day report",
    manager: ["full", "All days"],
    agent: ["part", "Own days"],
    cashier: ["none"],
  },
  {
    screen: "Shift notes",
    manager: ["full", "Write to anyone"],
    agent: ["part", "Read & reply"],
    cashier: ["part", "Read & reply"],
  },
  {
    screen: "History (who did what)",
    manager: ["full", "Full"],
    agent: ["none"],
    cashier: ["none"],
  },
  {
    screen: "Users & roles",
    manager: ["full", "Full"],
    agent: ["none"],
    cashier: ["none"],
  },
];
