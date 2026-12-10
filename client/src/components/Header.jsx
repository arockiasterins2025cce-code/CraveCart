import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function logout() {
    signOut();
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand"><span className="brand-mark"><UtensilsCrossed size={20} /></span><span>crave<span className="brand-accent">cart</span><small>CRAVINGS MADE SMART</small></span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/menu">Our menu</NavLink>
          <NavLink to="/budget">Budget meals</NavLink>
          <NavLink to="/homemade">Homemade</NavLink>
          {user?.role === "customer" && <NavLink to="/dashboard">My table</NavLink>}
          {user?.role === "vendor" && <NavLink to="/vendor">Vendor studio</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="header-actions">
          <Link to="/cart" className="cart-link" aria-label={`Cart, ${count} items`}><ShoppingBag size={19} /><span>Cart</span>{count > 0 && <b>{count}</b>}</Link>
          {user ? <button className="user-button" onClick={logout} title="Sign out"><span>{user.name.split(" ")[0]}</span><ArrowRight size={14} /></button> : <Link to="/signin" className="button button-dark sign-in">Sign in <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </header>
  );
}
