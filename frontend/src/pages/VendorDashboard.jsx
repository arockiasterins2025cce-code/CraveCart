import { BarChart3, Check, Clock3, Eye, EyeOff, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatINR } from "../utils/currency";
import { uploadFoodImage } from "../services/upload";

const emptyDish = { name: "", description: "", price: "", image: "", category: "", homemade: true, popular: false };
const orderStatuses = ["Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

export default function VendorDashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dish, setDish] = useState(emptyDish);
  const [editing, setEditing] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [overviewResponse, foodsResponse, categoriesResponse, ordersResponse] = await Promise.all([
        api.get("/vendor/overview"), api.get("/foods/vendor/all"), api.get("/categories"), api.get("/orders")
      ]);
      setOverview(overviewResponse.data.overview);
      setFoods(foodsResponse.data.foods);
      setCategories(categoriesResponse.data.categories);
      setOrders(ordersResponse.data.orders);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function editFood(food) {
    setEditing(food._id);
    setDish({
      name: food.name,
      description: food.description,
      price: food.price,
      image: food.image,
      category: food.category?._id || "",
      homemade: food.homemade,
      popular: food.popular
    });
    document.getElementById("vendor-food-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function saveFood(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = { ...dish, price: Number(dish.price), available: true };
      if (editing) await api.patch(`/foods/${editing}`, payload);
      else await api.post("/foods", payload);
      setDish(emptyDish);
      setEditing("");
      setNotice(editing ? "Dish updated." : "Your dish is now listed.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const image = await uploadFoodImage(file);
      setDish((current) => ({ ...current, image }));
      setNotice("Food image uploaded.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  async function toggleAvailability(food) {
    try {
      await api.patch(`/foods/${food._id}`, { available: !food.available });
      setFoods((current) => current.map((item) => item._id === food._id ? { ...item, available: !food.available } : item));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function removeFood(food) {
    if (!window.confirm(`Remove ${food.name} from your listings?`)) return;
    try {
      await api.delete(`/foods/${food._id}`);
      setFoods((current) => current.map((item) => item._id === food._id ? { ...item, available: false } : item));
      setNotice(`${food.name} is no longer available.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function updateOrderStatus(orderId, status) {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders((current) => current.map((order) => order._id === orderId ? { ...order, status: data.order.status } : order));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const vendorTabs = [
    { id: "foods", label: "My dishes", icon: UtensilsCrossed },
    { id: "orders", label: "Incoming orders", icon: Clock3 }
  ];

  return <main className="vendor-page">
    <aside className="vendor-sidebar"><div className="eyebrow"><span className="eyebrow-line" /> CRAVECART VENDOR</div><h2>Your kitchen,<br /><em>your rules.</em></h2><nav><a href="#vendor-overview">Overview</a><a href="#vendor-food-form">My dishes</a><a href="#vendor-orders">Incoming orders</a></nav><p>Signed in as <strong>{user?.name}</strong></p></aside>
    <section className="vendor-main">
      <header className="vendor-topbar"><span>Vendor studio / Dashboard</span><span className={user?.vendorApproved ? "approval-pill approved" : "approval-pill pending"}>{user?.vendorApproved ? "Approved kitchen" : "Approval pending"}</span></header>
      <div className="vendor-content">
        <div className="admin-page-heading" id="vendor-overview"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR KITCHEN, AT A GLANCE</div><h1>Let’s get <em>cooking.</em></h1><p>Manage your own menu and keep every customer in the loop.</p></div><button className="button button-outline" onClick={loadData}>Refresh</button></div>
        {!user?.vendorApproved && <div className="vendor-pending-note"><Clock3 size={20} /><div><strong>Your vendor application is being reviewed.</strong><p>Food listings, image uploads and order management unlock after an administrator approves your kitchen.</p></div></div>}
        {error && <div className="error-banner" role="alert">{error}</div>}
        {notice && <div className="success-banner"><Check size={16} /> {notice}</div>}
        {loading ? <Loading label="Loading your kitchen…" /> : <>
          <div className="vendor-stats">{[{ label: "Your dishes", value: overview?.foods || 0, icon: UtensilsCrossed }, { label: "Incoming orders", value: overview?.orders || 0, icon: Clock3 }, { label: "Awaiting action", value: overview?.pendingOrders || 0, icon: BarChart3 }, { label: "Sales to date", value: formatINR(overview?.revenue || 0), icon: BarChart3 }].map(({ label, value, icon: Icon }) => <article key={label}><Icon size={18} /><span>{label}</span><strong>{value}</strong></article>)}</div>
          <div className="vendor-tabs">{vendorTabs.map(({ id, label }) => <a key={id} href={id === "foods" ? "#vendor-food-form" : "#vendor-orders"}>{label}</a>)}</div>
          <div className="vendor-dashboard-grid">
            <section className="admin-panel" id="vendor-food-form"><div className="admin-panel-heading"><div><h2>{editing ? "Update your dish" : "Add a dish"}</h2><p>Keep descriptions clear and prices in rupees.</p></div></div>
              <form className="admin-form" onSubmit={saveFood}>
                <label>Food name<input required minLength={2} maxLength={100} value={dish.name} onChange={(event) => setDish({ ...dish, name: event.target.value })} /></label>
                <label>Description<textarea required maxLength={500} value={dish.description} onChange={(event) => setDish({ ...dish, description: event.target.value })} /></label>
                <div className="form-grid-two"><label>Price (₹)<input type="number" min="1" step="0.01" required value={dish.price} onChange={(event) => setDish({ ...dish, price: event.target.value })} /></label><label>Category<select required value={dish.category} onChange={(event) => setDish({ ...dish, category: event.target.value })}><option value="">Choose one</option>{categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select></label></div>
                <label>Upload a food image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={!user?.vendorApproved || uploadingImage} /><small className="muted-copy">{uploadingImage ? "Uploading image…" : dish.image ? "Image uploaded. You can also paste a hosted image URL below." : "JPG, PNG or WebP · up to 5 MB"}</small></label>
                <label>Image URL<input type="url" required value={dish.image} onChange={(event) => setDish({ ...dish, image: event.target.value })} placeholder="https://… or upload an image above" /></label>
                <label className="checkbox-field"><input type="checkbox" checked={dish.homemade} onChange={(event) => setDish({ ...dish, homemade: event.target.checked })} /> List in the homemade marketplace</label>
                <div className="form-actions"><button className="button button-dark" disabled={saving || uploadingImage || !user?.vendorApproved}>{saving ? "Saving…" : editing ? "Save changes" : <><Plus size={15} /> Add dish</>}</button>{editing && <button type="button" className="button button-outline" onClick={() => { setEditing(""); setDish(emptyDish); }}>Cancel</button>}</div>
                {!user?.vendorApproved && <small className="muted-copy">Listing actions unlock after vendor approval.</small>}
              </form>
            </section>
            <section className="admin-panel vendor-food-list"><div className="admin-panel-heading"><div><h2>My menu <span className="admin-count">{foods.length}</span></h2><p>Only your own dishes can be changed here.</p></div></div>
              {foods.length ? foods.map((food) => <article className="vendor-food-row" key={food._id}><img src={food.image} alt="" /><div><strong>{food.name}</strong><small>{formatINR(food.price)} · {food.homemade ? "Homemade" : "Menu"} · {food.available ? "Available" : "Hidden"}</small></div><button className="icon-action" disabled={!user?.vendorApproved} onClick={() => editFood(food)}>Edit</button><button className="icon-action" disabled={!user?.vendorApproved} aria-label={`${food.available ? "Hide" : "Show"} ${food.name}`} onClick={() => toggleAvailability(food)}>{food.available ? <EyeOff size={15} /> : <Eye size={15} />}</button><button className="icon-action danger" disabled={!user?.vendorApproved} aria-label={`Remove ${food.name}`} onClick={() => removeFood(food)}><Trash2 size={15} /></button></article>) : <p className="admin-empty">Your first dish is ready to be added.</p>}
            </section>
          </div>
          <section className="admin-panel vendor-orders-panel" id="vendor-orders"><div className="admin-panel-heading"><div><h2>Incoming orders</h2><p>Order details show only the dishes from your kitchen.</p></div></div>
            {orders.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Dishes</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order._id}><td>#{order._id.slice(-6).toUpperCase()}</td><td>{order.user?.name || "Customer"}</td><td>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</td><td>{formatINR(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</td><td><label className="status-select"><span className="sr-only">Update status</span><select value={order.status} disabled={!user?.vendorApproved} onChange={(event) => updateOrderStatus(order._id, event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label><StatusBadge status={order.status} /></td></tr>)}</tbody></table></div> : <p className="admin-empty">New orders for your dishes will appear here.</p>}
          </section>
        </>}
      </div>
    </section>
  </main>;
}
