// LoginPage.jsx — "Sign in". After login, each role goes to its own home screen.
//
// Bootstrap grid:
//   computer: [ dark green hero (col-lg-6) | sign-in card (col-lg-6) ]
//   phone:    the hero is hidden ("d-none d-lg-flex"), only the card shows
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";
import BrandLogo from "../components/ui/BrandLogo";
import { login } from "../services/authApi";
import { ROLE_HOME } from "../utils/roles";

export default function LoginPage() {
  const { store, dispatch } = useGlobalReducer();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Already signed in? Go straight to the home screen.
  if (store.token && ROLE_HOME[store.user?.role]) return <Navigate to={ROLE_HOME[store.user.role]} replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { token, user } = await login(username.trim(), password);
      dispatch({ type: "login", token, user });
      navigate(ROLE_HOME[user.role], { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">
        {/* Left: only on computers */}
        <div className="col-lg-6 bg-dark text-white d-none d-lg-flex flex-column justify-content-between p-5">
          <div className="d-flex align-items-center gap-3">
            <BrandLogo size={52} />
            <span className="fs-5 fw-bold">Caribbean Express Market</span>
          </div>
          <div>
            <h1 className="display-4 fw-bold">Every drawer, counted and closed.</h1>
            <p className="opacity-75 mb-0">Register reports, money-transfer closes and shift notes for the whole store, in one place.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <span className="badge rounded-pill bg-white bg-opacity-10 fw-semibold px-3 py-2">Sales register</span>
            <span className="badge rounded-pill bg-white bg-opacity-10 fw-semibold px-3 py-2">Money transfer</span>
            <span className="badge rounded-pill bg-white bg-opacity-10 fw-semibold px-3 py-2">Manager</span>
          </div>
        </div>

        {/* Right (or the whole screen on a phone) */}
        <div className="col-lg-6 d-flex flex-column align-items-center justify-content-center py-5">
          <div className="d-flex d-lg-none align-items-center gap-2 mb-4">
            <BrandLogo />
            <span className="fw-bold">Caribbean Express Market</span>
          </div>

          <form className="card p-4 p-md-5 w-100" style={{ maxWidth: 420 }} onSubmit={submit}>
            <h2 className="h3 mb-1">Sign in</h2>
            <p className="small text-secondary mb-4">Your account decides which screens you see.</p>

            <label className="form-label small fw-semibold" htmlFor="username">Username</label>
            <input
              id="username"
              className="form-control form-control-lg mb-3"
              placeholder="e.g. jude"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />

            <label className="form-label small fw-semibold" htmlFor="password">Password or PIN</label>
            <input
              id="password"
              type="password"
              className="form-control form-control-lg"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <div className="alert alert-danger small mt-3 mb-0">{error.message}</div>}

            <button type="submit" className="btn btn-primary btn-lg w-100 mt-4" disabled={busy || !username.trim() || !password}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
            <p className="small text-secondary text-center mt-3 mb-0">Forgot your PIN? Ask a manager to reset it.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
