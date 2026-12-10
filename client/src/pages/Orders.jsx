import { ArrowRight, PackageCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import OrderProgress from "../components/OrderProgress";
import { formatINR } from "../utils/currency";

export default function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders").then(({ data }) => setOrders(data.orders)).catch((requestError) => setError(getErrorMessage(requestError))).finally(() => setLoading(false));
  }, []);

  return <main className="section orders-page"><div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF IS ON ITS WAY</div><h1>Your <em>orders.</em></h1><p>Every delicious moment, all in one place.</p></div>{location.state?.placedOrder && <div className="success-banner"><PackageCheck size={19} /> Your order is in! The kitchen is getting started.</div>}{loading ? <Loading label="Fetching your orders…" /> : error ? <div className="error-banner">{error}</div> : orders.length ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order._id}><div className="order-card-top"><div><span className="order-date">{new Date(order.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span><h2>Order <span>#{order._id.slice(-6).toUpperCase()}</span></h2></div><StatusBadge status={order.status} /></div><OrderProgress status={order.status} /><div className="order-card-items">{order.items.map((item, index) => <div key={`${item.name}-${index}`}><img src={item.image} alt="" /><span>{item.name}<small>Qty {item.quantity}</small></span></div>)}</div><div className="order-card-bottom"><span>{order.items.length} {order.items.length === 1 ? "item" : "items"} · {order.paymentMethod === "cash" ? "Cash on delivery" : "Mock card payment"}</span><strong>{formatINR(order.total)}</strong></div></article>)}</div> : <div className="empty-state"><span>📦</span><h3>No orders just yet</h3><p>There’s a first time for everything. Let’s find your new favorite.</p><Link to="/menu" className="button button-dark">Explore the menu <ArrowRight size={16} /></Link></div>}</main>;
}
