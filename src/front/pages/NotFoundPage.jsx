// NotFoundPage.jsx — a URL that doesn't exist.
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <h1 className="page-title">Page not found</h1>
      <p className="text-secondary">This address doesn't exist in the app.</p>
      <Link to="/" className="btn btn-primary">Go to my home screen</Link>
    </div>
  );
}
