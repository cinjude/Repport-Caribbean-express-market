// navigation.js — the sidebar links for each role.
//
// "match" (optional): a pattern to decide when the link is highlighted,
// for links whose URL changes (the transfer day id).
import { ROLES } from "./roles";

export function navFor(role, transferDayId) {
  const day = transferDayId ?? "today";

  if (role === ROLES.CASHIER) {
    return {
      subtitle: "Sales Register",
      sections: [
        {
          items: [
            {
              to: "/register/today",
              label: "My register report",
              icon: "bi-receipt",
            },
            {
              to: "/notes",
              label: "Shift notes",
              icon: "bi-chat-square-text",
              badge: "notes",
            },
            {
              to: "/register/reports",
              label: "My past reports",
              icon: "bi-clock-history",
            },
          ],
        },
      ],
    };
  }

  if (role === ROLES.AGENT) {
    return {
      subtitle: "Money Transfer",
      sections: [
        {
          items: [
            {
              to: `/transfer/${day}/close`,
              label: "Daily Close",
              icon: "bi-grid",
              match: /^\/transfer\/[^/]+\/close/,
            },
            {
              to: `/transfer/${day}/count`,
              label: "Cash Count",
              icon: "bi-cash-stack",
              match: /^\/transfer\/[^/]+\/count/,
            },
            {
              to: `/transfer/${day}/refunds`,
              label: "Refunds",
              icon: "bi-arrow-counterclockwise",
              match: /^\/transfer\/[^/]+\/refunds/,
            },
            {
              to: `/transfer/${day}/report`,
              label: "End-of-Day Report",
              icon: "bi-file-earmark-text",
              match: /^\/transfer\/[^/]+\/report/,
            },
            {
              to: "/notes",
              label: "Shift notes",
              icon: "bi-chat-square-text",
              badge: "notes",
            },
          ],
        },
      ],
    };
  }

  // Manager
  return {
    subtitle: "Manager console",
    sections: [
      { items: [{ to: "/overview", label: "Overview", icon: "bi-house" }] },
      {
        title: "Sales register",
        items: [
          {
            to: "/register/reports",
            label: "Register reports",
            icon: "bi-receipt",
          },
        ],
      },
      {
        title: "Money transfer",
        items: [
          {
            to: "/transfer/today/close",
            label: "Daily close",
            icon: "bi-grid",
            match: /^\/transfer\/[^/]+\/(close|count)/,
          },
          {
            to: "/transfer/today/refunds",
            label: "Refunds",
            icon: "bi-arrow-counterclockwise",
            match: /^\/transfer\/[^/]+\/refunds/,
          },
          {
            to: "/transfer/days",
            label: "End-of-day reports",
            icon: "bi-file-earmark-text",
            match: /^\/transfer\/(days|[^/]+\/report)/,
          },
        ],
      },
      {
        title: "Team",
        items: [
          {
            to: "/notes",
            label: "Shift notes",
            icon: "bi-chat-square-text",
            badge: "notes",
          },
          { to: "/users", label: "Users & roles", icon: "bi-person-gear" },
        ],
      },
    ],
  };
}
