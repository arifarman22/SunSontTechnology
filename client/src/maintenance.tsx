// ---------------------------------------------------------------------------
// MAINTENANCE MODE
// While MAINTENANCE_MODE is true, every page of the site shows the
// "Temporarily Paused" screen below instead of the real website.
//
// To bring the site back: change `true` to `false`, then commit and push.
// ---------------------------------------------------------------------------
export const MAINTENANCE_MODE = true;

export function MaintenancePage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "#f8fafc",
        fontFamily:
          "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        color: "#0f172a",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 12px" }}>
          The Deployment is Temporarily Paused
        </h1>
        <p style={{ fontSize: "1.05rem", lineHeight: 1.6, color: "#475569", margin: 0 }}>
          This site is currently unavailable. Please check back later.
        </p>
      </div>
    </div>
  );
}
