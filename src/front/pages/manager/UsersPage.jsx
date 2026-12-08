// UsersPage.jsx — (manager) staff accounts: roles, active, PIN reset, history.
import { useState } from "react";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import AccessMatrix from "../../components/users/AccessMatrix";
import ResetPinModal from "../../components/users/ResetPinModal";
import UserFormModal from "../../components/users/UserFormModal";
import UserHistoryModal from "../../components/users/UserHistoryModal";
import Avatar from "../../components/ui/Avatar";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import PageHeader from "../../components/ui/PageHeader";
import { listUsers, updateUser } from "../../services/usersApi";
import { ROLE_LABELS, ROLES } from "../../utils/roles";
import { initials } from "../../utils/text";

const ROLE_CARDS = [
  { role: ROLES.MANAGER, title: "Sees everything", text: "Both departments, all reports, all refunds. Writes shift notes to anyone. Adds users and sets roles.", dark: true },
  { role: ROLES.AGENT, title: "Transfers only", text: "Daily close, cash count, refunds and end-of-day report. Never sees sales register reports." },
  { role: ROLES.CASHIER, title: "Own register only", text: "Fills in their own register report and reads their notes. Never sees money transfer screens." },
];

export default function UsersPage() {
  const { store } = useGlobalReducer();
  const { data: users, setData: setUsers, loading, error, reload } = useApi(() => listUsers(), []);
  const [adding, setAdding] = useState(false);
  const [pinFor, setPinFor] = useState(null);
  const [historyFor, setHistoryFor] = useState(null);
  const [rowError, setRowError] = useState(null); // { id, message }

  // Change one field of one user, then put the saved user back in the list.
  async function change(user, data) {
    setRowError(null);
    try {
      const saved = await updateUser(user.id, data);
      setUsers(users.map((u) => (u.id === saved.id ? saved : u)));
    } catch (err) {
      setRowError({ id: user.id, message: err.message });
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Team"
        title="Users & roles"
        subtitle="Each person gets one role. The role decides which screens they can open."
        actions={<button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>Add user</button>}
      />

      <div className="row g-3 mb-4">
        {ROLE_CARDS.map((card) => (
          <div key={card.role} className="col-md-4">
            <div className={`card h-100 p-3 p-md-4 ${card.dark ? "text-bg-dark" : ""}`}>
              <div className={`text-uppercase small fw-bold ${card.dark ? "text-warning" : "text-primary"}`}>{ROLE_LABELS[card.role]}</div>
              <div className="h5 fw-bold">{card.title}</div>
              <div className="small">{card.text}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <AccessMatrix />
      </div>

      <div className="card overflow-hidden">
        <div className="card-header bg-white fw-bold py-3">People</div>
        {loading && !users && <Loading />}
        <ErrorAlert error={error} onRetry={reload} className="m-3" />
        <ul className="list-group list-group-flush">
          {users?.map((user) => {
            const isMe = user.id === store.user.id;
            return (
              <li key={user.id} className={`list-group-item py-3 ${user.is_active ? "" : "opacity-50"}`}>
                <div className="row g-3 align-items-center">
                  {/* Who: full width on a phone, left part on a computer */}
                  <div className="col-12 col-lg d-flex align-items-center gap-3">
                    <Avatar dark={user.role === ROLES.MANAGER}>{initials(user.name)}</Avatar>
                    <div>
                      <div className="fw-semibold">{user.name} {isMe && <span className="small text-secondary">(you)</span>}</div>
                      <div className="small text-secondary">@{user.username}{!user.is_active && " · disabled"}</div>
                      {rowError?.id === user.id && <div className="small text-danger">{rowError.message}</div>}
                    </div>
                  </div>

                  {/* Controls: under the name on a phone, on the right on a computer */}
                  <div className="col-12 col-lg-auto">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <select
                        className="form-select form-select-sm w-auto"
                        aria-label={`Role of ${user.name}`}
                        value={user.role}
                        disabled={isMe}
                        onChange={(e) => change(user, { role: e.target.value })}
                      >
                        {Object.values(ROLES).map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
                      </select>

                      <div className="form-check form-switch mb-0">
                        <input
                          id={`active-${user.id}`}
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          checked={user.is_active}
                          disabled={isMe}
                          onChange={(e) => change(user, { is_active: e.target.checked })}
                        />
                        <label className="form-check-label small" htmlFor={`active-${user.id}`}>Active</label>
                      </div>

                      <button type="button" className="btn btn-sm btn-light border" onClick={() => setPinFor(user)}>Reset PIN</button>
                      <button type="button" className="btn btn-sm btn-light border" onClick={() => setHistoryFor(user)}>History</button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <UserFormModal show={adding} onClose={() => setAdding(false)} onCreated={(user) => setUsers([...(users ?? []), user])} />
      <ResetPinModal user={pinFor} onClose={() => setPinFor(null)} />
      <UserHistoryModal user={historyFor} onClose={() => setHistoryFor(null)} />
    </>
  );
}
