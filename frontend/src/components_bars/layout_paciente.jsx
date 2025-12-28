import Sidebar from "./sidebar_paciente";
import Topbar from "./topbar";
import "../styles/layout.css";

export default function Layout({ children }) {
  return (
    <div className="app-container">
      <Topbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
