import Sidebar from "../components_bars/sidebar_gestor";
import Topbar from "./topbar_gestor";
import "../styles/layout.css";
import { Outlet } from "react-router-dom";

// "tag" (Layout) das barras para importar
export default function Layout() {
  return (
    <div className="app-container">
      <Topbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
