import { ArrowRight, Copy, Plus, UsersRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { formatINR } from "../utils/currency";

export default function GroupOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [foods, setFoods] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedFood, setSelectedFood] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [address, setAddress] = useState(user?.address || "");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [groupResponse, foodResponse] = await Promise.all([api.get("/groups"), api.get("/foods")]);
      setGroups(groupResponse.data.groups);
      setFoods(foodResponse.data.foods);
      setSelectedGroup((current) => current || groupResponse.data.groups.find((group) => group.status === "open")?._id || "");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function createGroup() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/groups");
      setGroups((current) => [data.group, ...current]);
      setSelectedGroup(data.group._id);
      setNotice(`Group created. Share code ${data.group.code} with your friends.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function joinGroup(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/groups/join", { code: joinCode });
      setGroups((current) => [data.group, ...current.filter((item) => item._id !== data.group._id)]);
      setSelectedGroup(data.group._id);
      setJoinCode("");
      setNotice("You joined the group order.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function saveSelection(event) {
    event.preventDefault();
    const group = groups.find((item) => item._id === selectedGroup);
    if (!group || !selectedFood) return;
    const ownMember = group.members.find((member) => member.user?._id === user.id);
    const selections = ownMember?.selections || [];
    const existing = selections.find((item) => item.food === selectedFood || item.food?._id === selectedFood);
    const updated = existing
      ? selections.map((item) => (item.food === selectedFood || item.food?._id === selectedFood)
        ? { foodId: selectedFood, quantity: Math.min(99, item.quantity + Number(quantity)) }
        : { foodId: item.food?._id || item.food, quantity: item.quantity })
      : [...selections.map((item) => ({ foodId: item.food?._id || item.food, quantity: item.quantity })), { foodId: selectedFood, quantity: Number(quantity) }];
    setBusy(true);
    setError("");
    try {
      const { data } = await api.put(`/groups/${selectedGroup}/selections`, { items: updated });
      setGroups((current) => current.map((item) => item._id === data.group._id ? data.group : item));
      setNotice("Your selections were saved.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function placeGroupOrder(groupId) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/groups/${groupId}/place`, { address, paymentMethod: "cash" });
      setGroups((current) => current.map((group) => group._id === data.group._id ? data.group : group));
      navigate("/orders", { state: { placedOrder: data.order._id } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  const activeGroup = groups.find((group) => group._id === selectedGroup);

  return <main className="section feature-page groups-page">
    <div className="feature-hero">
      <span className="feature-icon"><UsersRound size={24} /></span>
      <div className="eyebrow"><span className="eyebrow-line" /> GOOD FOOD IS BETTER TOGETHER</div>
      <h1>Make it a <em>group thing.</em></h1>
      <p>Start a shared order, invite your people with a code, and let everyone pick what they’re craving.</p>
    </div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    {notice && <div className="success-banner">{notice}</div>}
    <section className="group-actions">
      <button className="button button-dark" disabled={busy} onClick={createGroup}><Plus size={16} /> Create a group order</button>
      <form onSubmit={joinGroup}><label htmlFor="group-code">Have a group code?</label><input id="group-code" value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase())} maxLength={10} placeholder="10-character code" required /><button className="button button-outline" disabled={busy}>Join group</button></form>
    </section>
    {loading ? <Loading label="Loading your group orders…" /> : groups.length ? <div className="group-layout">
      <div className="group-list">{groups.map((group) => <button key={group._id} className={`group-list-item${selectedGroup === group._id ? " active" : ""}`} onClick={() => setSelectedGroup(group._id)}><span><UsersRound size={16} /> {group.code}</span><small>{group.status} · {group.members.length} members</small><strong>{formatINR(group.total)}</strong></button>)}</div>
      {activeGroup && <section className="group-detail">
        <header><div><span className="eyebrow"><span className="eyebrow-line" /> INVITE YOUR PEOPLE</span><h2>Group <em>{activeGroup.code}</em></h2><p>Created by {activeGroup.creator?.name || "you"} · {activeGroup.status}</p></div><button className="icon-action copy-code" onClick={() => navigator.clipboard.writeText(activeGroup.code)} aria-label="Copy group code"><Copy size={17} /></button></header>
        {activeGroup.status === "open" && <>
          <form className="group-selection-form" onSubmit={saveSelection}><label>Choose a dish<select value={selectedFood} onChange={(event) => setSelectedFood(event.target.value)} required><option value="">Select a dish</option>{foods.map((food) => <option value={food._id} key={food._id}>{food.name} — {formatINR(food.price)}</option>)}</select></label><label>Qty<input type="number" min="1" max="99" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label><button className="button button-dark" disabled={busy}><Plus size={15} /> Add selection</button></form>
          <label className="field-label group-address">Delivery address<textarea minLength={8} maxLength={300} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Enter an address before placing the order" /></label>
        </>}
        <div className="group-members">{activeGroup.members.map((member) => <article key={member.user?._id || member.user}><div className="group-member-heading"><strong>{member.user?.name || "Member"}{member.user?._id === user.id ? " (you)" : ""}</strong><b>{formatINR(member.total)}</b></div>{member.selections.length ? member.selections.map((item, index) => <div className="group-selection-row" key={`${item.food}-${index}`}><span>{item.name} × {item.quantity}</span><strong>{formatINR(item.price * item.quantity)}</strong></div>) : <small>No selections yet</small>}</article>)}</div>
        <div className="group-total"><span>Combined group total</span><strong>{formatINR(activeGroup.total)}</strong></div>
        {activeGroup.status === "open" && activeGroup.creator?._id === user.id && <button className="button button-dark group-place-button" disabled={busy || !activeGroup.total || address.trim().length < 8} onClick={() => placeGroupOrder(activeGroup._id)}>Place group order <ArrowRight size={16} /></button>}
      </section>}
    </div> : <div className="empty-state compact-empty"><span><UsersRound size={22} /></span><h3>No group orders yet</h3><p>Create one and invite your friends using its unique code.</p></div>}
  </main>;
}
