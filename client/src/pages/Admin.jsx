import { BarChart3, Check, ChevronDown, CircleDollarSign, ClipboardList, CookingPot, Plus, Trash2, Users, UtensilsCrossed } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import { formatINR } from "../utils/currency";
import { uploadFoodImage } from "../services/upload";

const emptyDish = { name: "", description: "", price: "", image: "", category: "", popular: false, homemade: false };
const statuses = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

export default function Admin() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [dish, setDish] = useState(emptyDish);
  const [editing, setEditing] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState("");
  const [categoryForm, setCategoryForm] = useState({ name: "", emoji: "" });
  const [editingCustomer, setEditingCustomer] = useState("");
  const [customerForm, setCustomerForm] = useState({ name: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsResponse, foodsResponse, categoriesResponse, ordersResponse, usersResponse] = await Promise.all([
        api.get("/admin/stats"), api.get("/foods/admin/all"), api.get("/categories"),
        api.get("/orders"), api.get("/admin/users")
      ]);
      setStats(statsResponse.data.stats);
      setFoods(foodsResponse.data.foods);
      setCategories(categoriesResponse.data.categories);
      setOrders(ordersResponse.data.orders);
      setUsers(usersResponse.data.users);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function startEdit(food) {
    setEditing(food._id);
    setDish({
      name: food.name, description: food.description, price: food.price,
      image: food.image,
      category: food.category?._id || "",
      popular: food.popular,
      homemade: food.homemade
    });
    document.getElementById("dish-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function saveDish(event) {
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
      setNotice(editing ? "Dish updated successfully." : "A new dish is on the menu.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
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
  }

  async function removeDish(food) {
    if (!window.confirm(`Remove ${food.name} from the menu?`)) return;
    try {
      await api.delete(`/foods/${food._id}`);
      setNotice(`${food.name} was removed from the menu.`);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function createCategory(event) {
    event.preventDefault();
    try {
      const { data } = await api.post("/categories", { name: newCategory });
      setCategories((existing) => [...existing, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategory("");
      setNotice("Category created.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Delete category “${category.name}”?`)) return;
    try {
      await api.delete(`/categories/${category._id}`);
      setCategories((existing) => existing.filter((item) => item._id !== category._id));
      setNotice("Category deleted.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function saveCategory(event) {
    event.preventDefault();
    try {
      const { data } = await api.patch(`/categories/${editingCategory}`, categoryForm);
      setCategories((existing) => existing.map((item) => item._id === editingCategory ? data.category : item));
      setEditingCategory("");
      setNotice("Category updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function updateStatus(orderId, status) {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders((existing) => existing.map((order) => order._id === orderId ? data.order : order));
      setNotice("Order status updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function saveCustomer(event) {
    event.preventDefault();
    try {
      const { data } = await api.patch(`/admin/users/${editingCustomer}`, customerForm);
      setUsers((existing) => existing.map((customer) => customer._id === editingCustomer ? data.user : customer));
      setEditingCustomer("");
      setNotice("Customer information updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "dishes", label: "Dishes", icon: UtensilsCrossed },
    { id: "categories", label: "Categories", icon: ClipboardList },
    { id: "orders", label: "Orders", icon: CookingPot },
    { id: "customers", label: "Users", icon: Users },
    { id: "vendors", label: "Vendors", icon: UtensilsCrossed }
  ];

  return <main className="admin-page"><aside className="admin-sidebar"><div className="admin-sidebar-heading"><div className="eyebrow"><span className="eyebrow-line" /> CRAVECART</div><h2>Kitchen<br /><em>control.</em></h2></div><nav className="admin-nav">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? "admin-nav-item active" : "admin-nav-item"} onClick={() => { setTab(id); setError(""); setNotice(""); }}><Icon size={17} />{label}{tab === id && <span />}</button>)}</nav><div className="admin-sidebar-note"><span>✳</span><p>Good food starts with good people.</p></div></aside><section className="admin-main"><header className="admin-topbar"><div><span className="admin-breadcrumb">Workspace /</span> {tabs.find((item) => item.id === tab)?.label}</div><span className="admin-live"><i /> LIVE DASHBOARD</span></header><div className="admin-content"><div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR KITCHEN, AT A GLANCE</div><h1>{tab === "overview" ? <>Welcome <em>back.</em></> : <>{tabs.find((item) => item.id === tab)?.label} <em>management.</em></>}</h1><p>Keep the good things moving. Here’s the latest.</p></div><button className="button button-outline admin-refresh" onClick={loadData}>Refresh</button></div>{error && <div className="error-banner" role="alert">{error}</div>}{notice && <div className="success-banner"><Check size={17} /> {notice}</div>}{loading ? <Loading label="Fetching your kitchen data…" /> : <>
      {tab === "overview" && <><div className="stats-grid">{[{ label: "Total users", value: stats?.users ?? 0, icon: Users, tone: "peach" }, { label: "Approved vendors", value: stats?.vendors ?? 0, icon: UtensilsCrossed, tone: "sage" }, { label: "Pending vendors", value: stats?.pendingVendors ?? 0, icon: Users, tone: "lilac" }, { label: "Food items", value: stats?.foods ?? 0, icon: ClipboardList, tone: "gold" }, { label: "Orders", value: stats?.orders ?? 0, icon: CookingPot, tone: "peach" }, { label: "Revenue", value: formatINR(stats?.revenue || 0), icon: CircleDollarSign, tone: "sage" }].map(({ label, value, icon: Icon, tone }) => <div className="stat-card" key={label}><span className={`stat-icon ${tone}`}><Icon size={18} /></span><span className="stat-label">{label}</span><strong>{value}</strong><small>All time</small></div>)}</div><section className="admin-panel"><div className="admin-panel-heading"><div><h2>Recent orders</h2><p>See how things are moving today.</p></div><button className="text-link" onClick={() => setTab("orders")}>All orders <span>→</span></button></div>{orders.slice(0, 5).length ? <OrderTable orders={orders.slice(0, 5)} onStatus={updateStatus} /> : <p className="admin-empty">No orders just yet. Your next happy customer is out there.</p>}</section></>}
      {tab === "dishes" && <div className="admin-dishes-layout"><section className="admin-panel"><div className="admin-panel-heading"><div><h2>{editing ? "Update this dish" : "Add a new dish"}</h2><p>Give people something delicious to think about.</p></div></div><form id="dish-form" className="admin-form" onSubmit={saveDish}><label>Dish name<input required minLength={2} maxLength={100} value={dish.name} onChange={(event) => setDish({ ...dish, name: event.target.value })} placeholder="e.g. Sunday morning pancakes" /></label><label>Description<textarea required maxLength={500} value={dish.description} onChange={(event) => setDish({ ...dish, description: event.target.value })} placeholder="Tell us what makes it special…" /></label><div className="form-grid-two"><label>Price (₹)<input type="number" min="1" step="0.01" required value={dish.price} onChange={(event) => setDish({ ...dish, price: event.target.value })} placeholder="150" /></label><label>Category<select required value={dish.category} onChange={(event) => setDish({ ...dish, category: event.target.value })}><option value="">Choose one</option>{categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select></label></div><label>Upload a food image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={uploadingImage} /><small className="muted-copy">{uploadingImage ? "Uploading image…" : dish.image ? "Image uploaded. You can paste a hosted image URL below." : "JPG, PNG or WebP · up to 5 MB"}</small></label><label>Image URL<input type="url" required value={dish.image} onChange={(event) => setDish({ ...dish, image: event.target.value })} placeholder="https://… or upload an image above" /></label><label className="checkbox-field"><input type="checkbox" checked={dish.homemade} onChange={(event) => setDish({ ...dish, homemade: event.target.checked })} /> Show in the homemade marketplace</label><label className="checkbox-field"><input type="checkbox" checked={dish.popular} onChange={(event) => setDish({ ...dish, popular: event.target.checked })} /> Mark as a popular pick</label><div className="form-actions"><button className="button button-dark" disabled={saving || uploadingImage}>{saving ? "Saving…" : editing ? "Save changes" : <><Plus size={16} /> Add to menu</>}</button>{editing && <button type="button" className="button button-outline" onClick={() => { setDish(emptyDish); setEditing(""); }}>Cancel</button>}</div></form></section><section className="admin-panel admin-food-list"><div className="admin-panel-heading"><div><h2>On the menu <span className="admin-count">{foods.length}</span></h2><p>Edit or retire a dish whenever you like.</p></div></div>{foods.map((food) => <div className="admin-food-row" key={food._id}><img src={food.image} alt="" /><div><strong>{food.name}</strong><span>{food.category?.name || "Uncategorized"} · {formatINR(food.price)}{food.vendor?.name ? ` · ${food.vendor.name}` : ""}{!food.available && " · unavailable"}</span></div><button className="icon-action" aria-label={`Edit ${food.name}`} onClick={() => startEdit(food)}>Edit</button><button className="icon-action danger" aria-label={`Remove ${food.name}`} onClick={() => removeDish(food)}><Trash2 size={15} /></button></div>)}</section></div>}
      {tab === "categories" && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Make room for more favorites</h2><p>Categories make finding the right bite easier.</p></div></div><form className="category-create-form" onSubmit={createCategory}><label className="sr-only" htmlFor="category-name">New category name</label><input id="category-name" required minLength={2} maxLength={40} value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="e.g. Breakfast" /><button className="button button-dark"><Plus size={16} /> Add category</button></form><div className="admin-category-list">{categories.map((category) => <div key={category._id}>{editingCategory === category._id ? <form className="category-edit-form" onSubmit={saveCategory}><input aria-label="Category name" required minLength={2} maxLength={40} value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /><input className="emoji-input" aria-label="Category emoji" maxLength={12} value={categoryForm.emoji} onChange={(event) => setCategoryForm({ ...categoryForm, emoji: event.target.value })} /><button className="icon-action">Save</button><button type="button" className="icon-action danger" onClick={() => setEditingCategory("")}>Cancel</button></form> : <><span>{category.emoji} {category.name}</span><div className="category-actions"><button className="icon-action" onClick={() => { setEditingCategory(category._id); setCategoryForm({ name: category.name, emoji: category.emoji }); }}>Edit</button><button className="icon-action danger" aria-label={`Delete ${category.name}`} onClick={() => deleteCategory(category)}><Trash2 size={15} /></button></div></>}</div>)}</div>{categories.length === 0 && <p className="admin-empty">No categories yet. Add one above to get started.</p>}</section>}
      {tab === "orders" && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Every order, one place</h2><p>Update an order status to let customers follow along.</p></div></div>{orders.length ? <OrderTable orders={orders} onStatus={updateStatus} /> : <p className="admin-empty">No orders to manage right now.</p>}</section>}
      {tab === "customers" && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Account management</h2><p>{users.length} customer and vendor accounts.</p></div></div>{users.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>User</th><th>Role</th><th>Email</th><th>Delivery address</th><th>Joined</th><th>Manage</th></tr></thead><tbody>{users.map((customer) => <tr key={customer._id}><td><strong>{customer.name}</strong></td><td>{customer.role}{customer.role === "vendor" && !customer.vendorApproved ? " · pending" : ""}</td><td>{customer.email}</td><td>{customer.address || "Not added yet"}</td><td>{new Date(customer.createdAt).toLocaleDateString()}</td><td><button className="icon-action" onClick={() => { setEditingCustomer(customer._id); setCustomerForm({ name: customer.name, address: customer.address || "" }); }}>Edit</button></td></tr>)}</tbody></table></div> : <p className="admin-empty">No users have signed up yet.</p>}{editingCustomer && <form className="customer-edit-form" onSubmit={saveCustomer}><label>Name<input required minLength={2} maxLength={80} value={customerForm.name} onChange={(event) => setCustomerForm({ ...customerForm, name: event.target.value })} /></label><label>Delivery address<input maxLength={300} value={customerForm.address} onChange={(event) => setCustomerForm({ ...customerForm, address: event.target.value })} /></label><button className="button button-dark">Save user</button><button type="button" className="button button-outline" onClick={() => setEditingCustomer("")}>Cancel</button></form>}</section>}
      {tab === "vendors" && <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Vendor approval</h2><p>Review and approve food vendors and home chefs.</p></div></div>{users.filter((item) => item.role === "vendor").length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>Vendor</th><th>Email</th><th>Joined</th><th>Approval</th></tr></thead><tbody>{users.filter((item) => item.role === "vendor").map((vendor) => <tr key={vendor._id}><td><strong>{vendor.name}</strong></td><td>{vendor.email}</td><td>{new Date(vendor.createdAt).toLocaleDateString()}</td><td><button className={`button ${vendor.vendorApproved ? "button-outline" : "button-dark"} vendor-approval-button`} onClick={async () => { try { const { data } = await api.patch(`/admin/vendors/${vendor._id}/approval`, { approved: !vendor.vendorApproved }); setUsers((current) => current.map((item) => item._id === vendor._id ? data.vendor : item)); setStats((current) => current ? { ...current, vendors: current.vendors + (data.vendor.vendorApproved ? 1 : -1), pendingVendors: current.pendingVendors + (data.vendor.vendorApproved ? -1 : 1) } : current); setNotice(data.vendor.vendorApproved ? "Vendor approved." : "Vendor approval revoked."); } catch (requestError) { setError(getErrorMessage(requestError)); } }}>{vendor.vendorApproved ? "Approved · revoke" : "Approve vendor"}</button></td></tr>)}</tbody></table></div> : <p className="admin-empty">No vendor applications yet.</p>}</section>}
    </>}</div></section></main>;
}

function OrderTable({ orders, onStatus }) {
  return <div className="table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order._id}><td><strong>#{order._id.slice(-6).toUpperCase()}</strong></td><td>{order.user?.name || "Customer"}</td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td><strong>{formatINR(order.total)}</strong></td><td><label className="status-select"><span className="sr-only">Update order status</span><select value={order.status} onChange={(event) => onStatus(order._id, event.target.value)}>{statuses.map((status) => <option value={status} key={status}>{status}</option>)}</select><ChevronDown size={13} /></label></td></tr>)}</tbody></table></div>;
}
