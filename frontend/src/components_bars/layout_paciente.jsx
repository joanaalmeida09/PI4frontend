import Sidebar from "./sidebar_paciente";
import Topbar from "./topbar_paciente";
import "../styles/layout.css";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="app-container">
      <Topbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <Outlet/>
        </main>
      </div>
    </div>
  );
}
