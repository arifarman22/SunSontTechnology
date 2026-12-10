import { createRoot } from "react-dom/client";
import App from "./App";
import { MAINTENANCE_MODE, MaintenancePage } from "./maintenance";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  MAINTENANCE_MODE ? <MaintenancePage /> : <App />,
);
