import { ArrowRight, Heart, MapPin, PackageCheck, Save, UsersRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatINR } from "../utils/currency";

export default function CustomerDashboard() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || "", address: user?.address || "" });
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profileResponse, ordersResponse, subscriptionResponse, groupResponse] = await Promise.all([
        api.get("/profile"), api.get("/orders"), api.get("/subscriptions"), api.get("/groups")
      ]);
      const data = profileResponse.data.user;
      setProfile({ name: data.name, address: data.address || "" });
      setFavorites(data.favorites || []);
      setAddresses(data.addresses || []);
      setOrders(ordersResponse.data.orders);
      setSubscriptions(subscriptionResponse.data.subscriptions);
      setGroups(groupResponse.data.groups);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const savedProfile = await updateUser(profile);
      setAddresses(savedProfile.addresses || []);
      setNotice("Your profile and saved address are up to date.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function removeFavorite(foodId) {
    try {
      await api.delete(`/profile/favorites/${foodId}`);
      setFavorites((current) => current.filter((food) => food._id !== foodId));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const activeSubscriptions = subscriptions.filter((subscription) => subscription.status === "active");
  const openGroups = groups.filter((group) => group.status === "open");

  return <main className="section feature-page dashboard-page">
    <div className="feature-hero dashboard-hero">
      <div className="eyebrow"><span className="eyebrow-line" /> YOUR CRAVECART</div>
      <h1>Welcome back, <em>{user?.name?.split(" ")[0]}.</em></h1>
      <p>Your orders, favorites and meal plans are all right here.</p>
    </div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    {notice && <div className="success-banner">{notice}</div>}
    {loading ? <Loading label="Loading your dashboard…" /> : <>
      <div className="customer-stats">
        <div><PackageCheck size={19} /><strong>{orders.length}</strong><span>Orders</span></div>
        <div><Heart size={19} /><strong>{favorites.length}</strong><span>Favorites</span></div>
        <div><MapPin size={19} /><strong>{activeSubscriptions.length}</strong><span>Active plans</span></div>
        <div><UsersRound size={19} /><strong>{openGroups.length}</strong><span>Open groups</span></div>
      </div>
      <div className="customer-dashboard-grid">
        <section className="dashboard-section profile-panel">
          <div className="dashboard-section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR DETAILS</div><h2>Profile & <em>address.</em></h2></div></div>
          <form className="profile-form" onSubmit={saveProfile}>
            <label>Name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required minLength={2} maxLength={80} /></label>
            <label>Email<input value={user?.email || ""} readOnly /></label>
            <label>Saved delivery address<textarea value={profile.address} onChange={(event) => setProfile({ ...profile, address: event.target.value })} maxLength={300} placeholder="Add your preferred delivery address" /></label>
            <button className="button button-dark" disabled={saving}><Save size={15} /> {saving ? "Saving…" : "Save profile"}</button>
          </form>
          {addresses.length > 0 && <div className="saved-addresses"><strong>Saved addresses</strong>{addresses.map((address) => <button key={address} onClick={() => setProfile((current) => ({ ...current, address }))}>{address}</button>)}</div>}
        </section>
        <section className="dashboard-section">
          <div className="dashboard-section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE LATEST</div><h2>Order <em>history.</em></h2></div><Link className="text-link" to="/orders">All orders <ArrowRight size={14} /></Link></div>
          {orders.length ? <div className="dashboard-order-list">{orders.slice(0, 4).map((order) => <article key={order._id}><div><strong>#{order._id.slice(-6).toUpperCase()}</strong><small>{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items</small></div><StatusBadge status={order.status} /><b>{formatINR(order.total)}</b></article>)}</div> : <p className="muted-copy">Your first delicious order will show up here.</p>}
        </section>
        <section className="dashboard-section favorite-panel">
          <div className="dashboard-section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> SAVED FOR LATER</div><h2>Your <em>favorites.</em></h2></div><Link to="/menu" className="text-link">Explore menu <ArrowRight size={14} /></Link></div>
          {favorites.length ? <div className="favorite-list">{favorites.map((food) => <article key={food._id}><img src={food.image} alt="" /><div><strong>{food.name}</strong><small>{formatINR(food.price)}</small></div><button className="icon-action danger" aria-label={`Remove ${food.name} from favorites`} onClick={() => removeFavorite(food._id)}><Heart size={16} fill="currentColor" /></button></article>)}</div> : <p className="muted-copy">Save dishes you love and they’ll be waiting here.</p>}
        </section>
        <section className="dashboard-section quick-links-panel">
          <div className="dashboard-section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR FOOD, YOUR WAY</div><h2>Smart <em>extras.</em></h2></div></div>
          <div className="dashboard-links"><Link to="/subscriptions"><MapPin size={18} /><span><strong>Meal subscriptions</strong><small>{activeSubscriptions.length} active</small></span><ArrowRight size={15} /></Link><Link to="/groups"><UsersRound size={18} /><span><strong>Group orders</strong><small>{openGroups.length} open groups</small></span><ArrowRight size={15} /></Link><Link to="/budget"><Heart size={18} /><span><strong>Budget meals</strong><small>Delicious within your limit</small></span><ArrowRight size={15} /></Link></div>
        </section>
      </div>
    </>}
  </main>;
}
