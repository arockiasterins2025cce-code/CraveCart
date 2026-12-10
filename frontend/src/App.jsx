import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "./context/CartContext";
import Header from "./components/Header";
import { RequireAdmin, RequireAuth, RequireRole } from "./components/RouteGuards";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import FoodDetail from "./pages/FoodDetail";
import AuthPage from "./pages/AuthPage";
import PasswordRecovery from "./pages/PasswordRecovery";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import BudgetMeals from "./pages/BudgetMeals";
import Subscriptions from "./pages/Subscriptions";
import GroupOrders from "./pages/GroupOrders";
import Homemade from "./pages/Homemade";
import CustomerDashboard from "./pages/CustomerDashboard";
import VendorDashboard from "./pages/VendorDashboard";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

function CartErrorNotice() {
  const { error, clearError } = useCart();
  return error ? <div className="cart-error-notice" role="alert">{error}<button onClick={clearError} aria-label="Dismiss error">×</button></div> : null;
}

export default function App() {
  return <>
    <ScrollToTop />
    <Header />
    <CartErrorNotice />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/menu/:id" element={<FoodDetail />} />
      <Route path="/budget" element={<BudgetMeals />} />
      <Route path="/homemade" element={<Homemade />} />
      <Route path="/signin" element={<AuthPage mode="signin" />} />
      <Route path="/signup" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<PasswordRecovery mode="request" />} />
      <Route path="/reset-password" element={<PasswordRecovery mode="reset" />} />
      <Route path="/cart" element={<Cart />} />
      <Route element={<RequireAuth />}>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/groups" element={<GroupOrders />} />
      </Route>
      <Route element={<RequireRole role="customer" />}>
        <Route path="/dashboard" element={<CustomerDashboard />} />
      </Route>
      <Route element={<RequireRole role="vendor" />}>
        <Route path="/vendor" element={<VendorDashboard />} />
      </Route>
      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<main className="section not-found"><div className="eyebrow"><span className="eyebrow-line" /> WRONG TURN</div><h1>That page isn’t<br /><em>on the menu.</em></h1><a className="button button-dark" href="/">Back to the good stuff</a></main>} />
    </Routes>
  </>;
}
