import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  // Vérifie si le chemin correspond à la route active
  const isActive = (path) => location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white shadow-lg relative">
        {/* Header Sidebar */}
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">Admin Panel</h2>
          <p className="text-sm text-gray-400 mt-1">
            Bienvenue, {user?.prenom} {user?.nom}
          </p>
          <p className="text-xs text-gray-500 bg-gray-900 px-2 py-1 rounded mt-2 inline-block">
            {user?.role}
          </p>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-2">
            <li>
              <Link
                to="/admin/dashboard"
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive("/admin/dashboard")
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                📊 Dashboard
              </Link>
            </li>
            <li>
              <Link
                to="/admin/products"
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive("/admin/products")
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                🛍️ Produits
              </Link>
            </li>
            <li>
              <Link
                to="/admin/commandes"
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive("/admin/commandes")
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                📦 Commandes
              </Link>
            </li>
          </ul>
        </nav>

        {/* Footer Sidebar */}
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            🚪 Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-800">
              {location.pathname === "/admin/dashboard" && "Tableau de Bord"}
              {location.pathname.startsWith("/admin/products") &&
                "Gestion des Produits"}
              {location.pathname.startsWith("/admin/commandes") &&
                "Gestion des Commandes"}
            </h1>

            {/* User Info */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">
                  {user?.prenom} {user?.nom}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                {user?.prenom?.[0]}
                {user?.nom?.[0]}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 p-4 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} Admin Panel - Tous droits réservés
        </footer>
      </div>
    </div>
  );
}

export default AdminLayout;
