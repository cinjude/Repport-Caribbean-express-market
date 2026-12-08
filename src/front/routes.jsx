
import { Navigate, createBrowserRouter } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import RequireAuth from "./components/layout/RequireAuth";
import { ROLES } from "./utils/roles";

import LoginPage from "./pages/LoginPage";
import HomeRedirect from "./pages/HomeRedirect";
import NotFoundPage from "./pages/NotFoundPage";

import MyReportTodayPage from "./pages/register/MyReportTodayPage";
import RegisterReportsPage from "./pages/register/RegisterReportsPage";
import RegisterReportDetailPage from "./pages/register/RegisterReportDetailPage";

import TransferDayLayout from "./pages/transfer/TransferDayLayout";
import DailyClosePage from "./pages/transfer/DailyClosePage";
import CashCountPage from "./pages/transfer/CashCountPage";
import RefundsPage from "./pages/transfer/RefundsPage";
import EndOfDayReportPage from "./pages/transfer/EndOfDayReportPage";
import TransferDaysPage from "./pages/transfer/TransferDaysPage";

import OverviewPage from "./pages/manager/OverviewPage";
import UsersPage from "./pages/manager/UsersPage";
import ShiftNotesPage from "./pages/notes/ShiftNotesPage";

const { MANAGER, AGENT, CASHIER } = ROLES;

const only = (roles, page) => <RequireAuth roles={roles}>{page}</RequireAuth>;

export const router = createBrowserRouter(
  [
    { path: "/login", element: <LoginPage /> },
    {
      path: "/",
      element: (
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      ),
      children: [
        { index: true, element: <HomeRedirect /> },

        // Manager
        { path: "overview", element: only([MANAGER], <OverviewPage />) },
        { path: "users", element: only([MANAGER], <UsersPage />) },

        // Sales register
        { path: "register/today", element: only([CASHIER], <MyReportTodayPage />) },
        { path: "register/reports", element: only([CASHIER, MANAGER], <RegisterReportsPage />) },
        { path: "register/reports/:reportId", element: only([CASHIER, MANAGER], <RegisterReportDetailPage />) },

        // Money transfer. ":dayId" can be a number or the word "today".
        { path: "transfer/days", element: only([MANAGER], <TransferDaysPage />) },
        {
          path: "transfer/:dayId",
          element: only([AGENT, MANAGER], <TransferDayLayout />),
          children: [
            { index: true, element: <Navigate to="close" replace /> },
            { path: "close", element: <DailyClosePage /> },
            { path: "count", element: <CashCountPage /> },
            { path: "refunds", element: <RefundsPage /> },
            { path: "report", element: <EndOfDayReportPage /> },
          ],
        },

        // Everyone
        { path: "notes", element: <ShiftNotesPage /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.VITE_BASENAME || "/" }
);
