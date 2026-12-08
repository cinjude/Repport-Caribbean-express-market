// Shown instead of the app when VITE_BACKEND_URL is missing from .env
export default function BackendURLWarning() {
  return (
    <div className="container py-5" style={{ maxWidth: 640 }}>
      <h1 className="h3">Missing VITE_BACKEND_URL</h1>
      <p>The app doesn't know where the Flask API is. Add this line to your <code>.env</code> file, then restart the frontend:</p>
      <pre className="bg-light p-3 rounded">VITE_BACKEND_URL=https://your-codespace-3001.app.github.dev</pre>
      <p className="text-secondary small mb-0">In Codespaces, copy the address of port 3001 from the Ports tab (no "/" at the end).</p>
    </div>
  );
}
