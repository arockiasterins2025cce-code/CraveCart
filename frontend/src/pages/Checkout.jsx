import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, MapPin, Wallet } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatINR, getOrderPricing } from "../utils/currency";

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearLocal } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.address || "");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pricing = getOrderPricing(subtotal);

  useEffect(() => { if (!items.length) navigate("/cart", { replace: true }); }, [items.length, navigate]);

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", { address, paymentMethod });
      clearLocal();
      navigate("/orders", { replace: true, state: { placedOrder: data.order._id } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="section checkout-page"><Link to="/cart" className="back-link"><ArrowLeft size={15} /> Back to your cart</Link><div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> ALMOST THERE</div><h1>Let’s get this <em>to you.</em></h1></div><form className="checkout-layout" onSubmit={placeOrder}><div className="checkout-fields"><section className="checkout-card"><div className="checkout-card-heading"><span className="checkout-step">01</span><div><h2>Where should we go?</h2><p>Your food is almost on its way.</p></div><MapPin size={19} /></div><label className="field-label">Delivery address<textarea required minLength={8} maxLength={300} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Street address, apartment, city, PIN code" /></label></section><section className="checkout-card"><div className="checkout-card-heading"><span className="checkout-step">02</span><div><h2>How would you like to pay?</h2><p>Choose what works best for you.</p></div></div><div className="payment-options"><label className={paymentMethod === "cash" ? "payment-option selected" : "payment-option"}><input type="radio" name="payment" value="cash" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} /><Wallet size={19} /><span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>{paymentMethod === "cash" && <CheckCircle2 size={17} />}</label><label className={paymentMethod === "card" ? "payment-option selected" : "payment-option"}><input type="radio" name="payment" value="card" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} /><CreditCard size={19} /><span><strong>Mock card payment</strong><small>Demo only — no payment is captured</small></span>{paymentMethod === "card" && <CheckCircle2 size={17} />}</label></div></section></div><aside className="order-summary checkout-summary"><h2>Your <em>order.</em></h2><div className="checkout-items">{items.map(({ food, quantity }) => <div className="checkout-item" key={food._id || food.id}><img src={food.image} alt="" /><span>{food.name} <small>× {quantity}</small></span><strong>{formatINR(food.price * quantity)}</strong></div>)}</div><div className="summary-row"><span>Subtotal</span><strong>{formatINR(pricing.subtotal)}</strong></div><div className="summary-row"><span>Delivery charge</span><strong>{pricing.deliveryFee ? formatINR(pricing.deliveryFee) : "Free"}</strong></div><div className="summary-row"><span>Discount</span><strong>−{formatINR(pricing.discount)}</strong></div><div className="summary-row summary-total"><span>Payable total</span><strong>{formatINR(pricing.total)}</strong></div>{error && <div className="error-banner" role="alert">{error}</div>}<button className="button button-dark checkout-link" disabled={submitting}>{submitting ? "Placing your order…" : <>Place your order <ArrowRight size={16} /></>}</button><p className="summary-secure">✳ &nbsp;Your order will be freshly prepared.</p></aside></form></main>;
}
