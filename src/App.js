import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./component/ProtectedRoute";

// Pages Admin
import AdminLayout from "./pages/AdminLayout";
import Dashboard from "./pages/Dashboard";
import ProductsList from "./pages/ProductsList";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import CommandesAdmin from "./pages/CommandesAdmin";

// Pages Publiques
import Login from "./pages/Login";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ================= ROUTE PUBLIQUE ================= */}
          <Route path="/" element={<Login />} />

          {/* ================= ROUTES ADMIN PROTÉGÉES ================= */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Route racine redirige vers le dashboard */}
            <Route index element={<Dashboard />} />
            
            {/* Routes admin */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<ProductsList />} />
            <Route path="products/add" element={<AddProduct />} />
            <Route path="products/edit/:id" element={<EditProduct />} />
            <Route path="commandes" element={<CommandesAdmin />} />
          </Route>

          {/* ================= ROUTE 404 ================= */}
          <Route
            path="*"
            element={<h2 className="text-center mt-10">Page non trouvée</h2>}
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
