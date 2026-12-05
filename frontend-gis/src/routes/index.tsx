//import react router dom
import { Routes, Route, Navigate } from "react-router";

//import useAuthStore
import { useAuthStore } from "../stores/auth";

//import view login
import Login from "../views/auth/login";

//import view dashboard
import Dashboard from "../views/admin/dashboard";

//import view forbidden
import Forbidden from "../views/admin/forbidden";

//import view permissions index
import Permissions from "../views/admin/permissions/index";

//import view permission create
import PermissionCreate from "../views/admin/permissions/create";

//import view permission edit
import PermissionEdit from "../views/admin/permissions/edit";

//import view roles index
import Roles from "../views/admin/roles/index";

//import view role create
import RoleCreate from "../views/admin/roles/create";

//import view role edit
import RoleEdit from "../views/admin/roles/edit";

//import view users index
import Users from "../views/admin/users/index";

//import view user create
import UserCreate from "../views/admin/users/create";

//import view user edit
import UserEdit from "../views/admin/users/edit";

//import view settings index
import Settings from "../views/admin/settings";

//import view categories index
import Categories from "../views/admin/categories/index";

//import view categories create
import CategoryCreate from "../views/admin/categories/create";

//import view categories edit
import CategoryEdit from "../views/admin/categories/edit";

//import view maps index
import Maps from "../views/admin/maps/index";

//import view maps create
import MapCreate from "../views/admin/maps/create";

//import view maps edit
import MapEdit from "../views/admin/maps/edit";

//import view home
import Home from "../views/public/home/index";

export default function AppRoutes() {

  // Ambil state isAuthenticated dari useAuthStore
  const isAuthenticated = useAuthStore((state) => state.token !== '');
  
  return (
    <Routes>

      {/* route "/login" */}
      < Route path="/login" element={
        isAuthenticated ? <Navigate to="/admin/dashboard" replace /> : <Login />
      } />

      {/* route "/admin/dashboard" */}
      < Route path="/admin/dashboard" element={
        isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/forbidden" */}
      < Route path="/admin/forbidden" element={
        isAuthenticated ? <Forbidden /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/permissions" */}
      < Route path="/admin/permissions" element={
        isAuthenticated ? <Permissions /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/permissions/create" */}
      < Route path="/admin/permissions/create" element={
        isAuthenticated ? <PermissionCreate /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/permissions/edit/:id" */}
      < Route path="/admin/permissions/edit/:id" element={
        isAuthenticated ? <PermissionEdit /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/roles" */}
      < Route path="/admin/roles" element={
        isAuthenticated ? <Roles /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/roles/create" */}
      < Route path="/admin/roles/create" element={
        isAuthenticated ? <RoleCreate /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/roles/edit/:id" */}
      < Route path="/admin/roles/edit/:id" element={
        isAuthenticated ? <RoleEdit /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/users" */}
      < Route path="/admin/users" element={
        isAuthenticated ? <Users /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/users/create" */}
      < Route path="/admin/users/create" element={
        isAuthenticated ? <UserCreate /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/users/edit/:id" */}
      < Route path="/admin/users/edit/:id" element={
        isAuthenticated ? <UserEdit /> : <Navigate to="/login" replace />
      } />

        {/* route "/admin/settings" */}
        <Route path="/admin/settings" element={
        isAuthenticated ? <Settings /> : <Navigate to="/login" replace />
        } />

      {/* route "/admin/categories" */}
      < Route path="/admin/categories" element={
        isAuthenticated ? <Categories /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/categories/create" */}
      < Route path="/admin/categories/create" element={
        isAuthenticated ? <CategoryCreate /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/categories/edit/:id" */}
      < Route path="/admin/categories/edit/:id" element={
        isAuthenticated ? <CategoryEdit /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/maps" */}
      < Route path="/admin/maps" element={
        isAuthenticated ? <Maps /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/maps/create" */}
      < Route path="/admin/maps/create" element={
        isAuthenticated ? <MapCreate /> : <Navigate to="/login" replace />
      } />

      {/* route "/admin/maps/edit/:id" */}
      < Route path="/admin/maps/edit/:id" element={
        isAuthenticated ? <MapEdit /> : <Navigate to="/login" replace />
      } />

      {/* route "/" */}
      < Route path="/" element={
        <Home />
      } />

    </Routes>
  )

}