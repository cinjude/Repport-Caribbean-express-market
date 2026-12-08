// TransferDayLayout.jsx — loads ONE money-transfer day and shares it with
// its 4 screens: Daily close, Cash count, Refunds, End-of-day report.
//
// The day is loaded once here, then each screen gets it with:
//   const { day, reload, isOpen, isManager, basePath } = useOutletContext();
//
// "/transfer/today/close" is a shortcut:
//   - agent:   POST /today → finds or OPENS today's close
//   - manager: looks for today's close, but never creates one
// Then the URL is replaced with the real id: "/transfer/12/close".
import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import { getDay, listDays, openTodayDay } from "../../services/transferApi";
import { storeToday } from "../../utils/dates";
import { ROLES } from "../../utils/roles";

const SECTIONS = ["close", "count", "refunds", "report"];

async function findToday(isManager) {
  if (!isManager) return openTodayDay();
  const result = await listDays({ date: storeToday(), per_page: 1 });
  return result.items[0] ?? null;
}

export default function TransferDayLayout() {
  const { dayId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { store, dispatch } = useGlobalReducer();
  const isManager = store.user.role === ROLES.MANAGER;

  const [day, setDay] = useState(null);
  const [error, setError] = useState(null);
  const [noDayToday, setNoDayToday] = useState(false);

  const section = SECTIONS.find((s) => pathname.endsWith(`/${s}`)) ?? "close";

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setNoDayToday(false);

    async function load() {
      try {
        if (dayId === "today") {
          const today = await findToday(isManager);
          if (cancelled) return;
          if (!today) return setNoDayToday(true);
          if (!isManager) dispatch({ type: "set_transfer_day", dayId: today.id });
          setDay(today);
          navigate(`/transfer/${today.id}/${section}`, { replace: true });
        } else {
          const loaded = await getDay(dayId);
          if (!cancelled) setDay(loaded);
        }
      } catch (err) {
        if (!cancelled) setError(err);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // "section" is left out on purpose: switching screens must not reload the day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayId, isManager, dispatch, navigate]);

  // Screens call reload() after a change (refund added, day closed...).
  const reload = useCallback(async () => {
    if (!day) return;
    setDay(await getDay(day.id));
  }, [day]);

  if (error) return <ErrorAlert error={error} />;
  if (noDayToday) {
    return (
      <div className="card p-3 p-md-4 text-center py-5">
        <h2 className="h4">No money transfer close today yet</h2>
        <p className="text-secondary">The agent opens it when they start the day.</p>
        <Link to="/transfer/days" className="btn btn-primary">See past days</Link>
      </div>
    );
  }
  if (!day || String(day.id) !== String(dayId)) return <Loading text="Opening the day…" />;

  const basePath = `/transfer/${day.id}`;
  const context = { day, setDay, reload, isOpen: day.status === "open", isManager, basePath };

  return (
    <>
      {isManager && (
        <div className="d-flex flex-column flex-md-row align-items-md-center gap-2 mb-3 d-print-none">
          <Link to="/transfer/days" className="btn btn-sm btn-light border align-self-start">← All days</Link>
          {/* flex-nowrap + overflow-auto: on a phone the tabs scroll sideways */}
          <nav className="nav nav-pills flex-nowrap overflow-auto text-nowrap">
            <NavLink className="nav-link" to={`${basePath}/close`}>Daily close</NavLink>
            <NavLink className="nav-link" to={`${basePath}/count`}>Cash count</NavLink>
            <NavLink className="nav-link" to={`${basePath}/refunds`}>Refunds</NavLink>
            <NavLink className="nav-link" to={`${basePath}/report`}>End-of-day report</NavLink>
          </nav>
        </div>
      )}

      {day.status === "closed" && (
        <div className="alert alert-info d-print-none">
          <i className="bi bi-lock me-2" />
          {isManager
            ? <>Closed by {day.agent?.name}. Check it on the <Link to={`${basePath}/report`}>End-of-day report</Link>, then review or reopen it.</>
            : "This day is closed and waiting for the manager's review. Ask a manager if something must change."}
        </div>
      )}
      {day.status === "reviewed" && (
        <div className="alert alert-success d-print-none">
          <i className="bi bi-check2-circle me-2" />Reviewed and locked. Nothing can change anymore.
        </div>
      )}

      <Outlet context={context} />
    </>
  );
}
