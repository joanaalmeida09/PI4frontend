testegestor;
import "../../components_bars/layout.jsx";
import Layout from "../../components_bars/layout.jsx";
import { useNavigate } from "react-router-dom";
import AuthService from "./AuthService";

export default function Testegestor() {
  const navigate = useNavigate();

  const handleLogout = () => {
    AuthService.logout(); // remove token e utilizador do localStorage
    navigate("/login");
  };

  return (
    <Layout>
      <div className="termos-page">
        <div className="termos-card">
          <h1>pag gestor</h1>
          <button
            onClick={handleLogout}
            style={{
              marginTop: "20px",
              padding: "10px 20px",
              backgroundColor: "#0077cc",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </Layout>
  );
}
