import Sidebar from "./sidebar";
import Topbar from "./topbar";
import "../styles/layout.css";

export default function Layout({ children }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="content">
          {children}
        </div>
      </div>
    </div>
  );
}
