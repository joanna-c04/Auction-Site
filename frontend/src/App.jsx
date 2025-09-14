import React, { useContext, useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import "bootstrap/dist/css/bootstrap.min.css";
import { ThemeProvider } from "./components/ui/ThemeContext";
import Navbar from "./components/layout/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Unauthorised from "./pages/Unauthorised";
import AuctionDetails from "./pages/AuctionDetails";
import Home from "./pages/Home";
import UploadAuction from "./pages/UploadAuction";
import Buy from "./pages/Buy";
import AuthenticateItems from "./pages/AuthenticateItems";
import EditProfile from "./pages/EditProfile.jsx";
import StoreSettings from "./pages/StoreSettings";
import ManagerStats from "./pages/ManagerStats";
import Checkout from "./pages/Checkout";
import Notifications from "./pages/Notifications";

import Expertise from "./pages/Expertise";
import ExpertAvailability from "./pages/Availabilities";
import EditRoles from "./pages/EditRoles";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";

import RedirectIfAuthenticated from "./components/utils/RedirectIfAuthenticated";
import ProtectedRoute from "./components/utils/ProtectedRoute";

const ProfileRedirect = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      if (location.pathname !== `/profile/${user.username}`) {
        navigate(`/profile/${user.username}`, { replace: true });
      }
    } else {
      if (location.pathname !== "/login") {
        navigate("/login", { replace: true });
      }
    }
  }, [user, navigate, location]);

  return null;
};

// Wrap everything inside a function
const App = () => {
  const [auctions, setAuctions] = useState([]);

  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <div>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/item/:id" element={<AuctionDetails />} />

              <Route
                path="/login"
                element={
                  <RedirectIfAuthenticated>
                    <Login />
                  </RedirectIfAuthenticated>
                }
              />
              <Route
                path="/register"
                element={
                  <RedirectIfAuthenticated>
                    <Register />
                  </RedirectIfAuthenticated>
                }
              />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/expertise" element={<Expertise />} />
              <Route path="/availabilities" element={<ExpertAvailability />} />
              <Route path="/profile" element={<ProfileRedirect />} />
              <Route path="/edit-profile" element={<EditProfile />} />
              <Route path="/notifications" element={<Notifications />} />

              <Route
                path="/sell"
                element={<UploadAuction setAuctions={setAuctions} />}
              />
              <Route path="/buy" element={<Buy />} />
              <Route path="/buy/:category" element={<Buy />} />
              <Route path="/search" element={<Buy />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/success" element={<PaymentSuccess />} />
              <Route path="/cancel" element={<PaymentCancel />} />

              {/* Protected Routes */}
              <Route
                path="/store-settings"
                element={
                  <ProtectedRoute
                    component={StoreSettings}
                    allowedRoles={["manager"]}
                  />
                }
              />
              <Route
                path="/site-statistics"
                element={
                  <ProtectedRoute
                    component={ManagerStats}
                    allowedRoles={["manager"]}
                  />
                }
              />
              <Route
                path="/authenticate"
                element={
                  <ProtectedRoute
                    component={AuthenticateItems}
                    allowedRoles={["expert", "manager"]}
                  />
                }
              />
              <Route
                path="/edit-roles"
                element={
                  <ProtectedRoute
                    component={EditRoles}
                    allowedRoles={["manager"]}
                  />
                }
              />
              {/* Redirect Pages */}
              <Route path="/unauthorised" element={<Unauthorised />} />
            </Routes>
          </div>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
