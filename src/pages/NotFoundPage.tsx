import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="state state--empty">
        <strong>404 — Page not found</strong>
        <p>The page you’re looking for doesn’t exist.</p>
        <Link className="btn btn--primary" to="/">
          Back to overview
        </Link>
      </div>
    </div>
  );
}

