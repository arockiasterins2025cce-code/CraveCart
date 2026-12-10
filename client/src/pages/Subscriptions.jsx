import { CalendarDays, Check, Clock3, PackageCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import Loading from "../components/Loading";
import { formatINR } from "../utils/currency";

export default function Subscriptions() {
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [plansResponse, subscriptionsResponse] = await Promise.all([
        api.get("/subscriptions/plans"),
        api.get("/subscriptions")
      ]);
      setPlans(plansResponse.data.plans);
      setSubscriptions(subscriptionsResponse.data.subscriptions);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function subscribe(plan) {
    setBusy(plan.id);
    setError("");
    setNotice("");
    try {
      const { data } = await api.post("/subscriptions", { plan: plan.id });
      setSubscriptions((current) => [data.subscription, ...current]);
      setNotice(`${plan.name} meal plan is active.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function cancel(subscriptionId) {
    setBusy(subscriptionId);
    setError("");
    try {
      const { data } = await api.patch(`/subscriptions/${subscriptionId}/cancel`);
      setSubscriptions((current) => current.map((item) => item._id === data.subscription._id ? data.subscription : item));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  return <main className="section feature-page">
    <div className="feature-hero">
      <span className="feature-icon"><CalendarDays size={24} /></span>
      <div className="eyebrow"><span className="eyebrow-line" /> THE EVERYDAY GOODNESS PLAN</div>
      <h1>Your meals, <em>sorted.</em></h1>
      <p>Simple student-friendly meal plans with clear prices, real meals and no long-term lock-in.</p>
    </div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    {notice && <div className="success-banner"><Check size={17} /> {notice}</div>}
    {loading ? <Loading label="Loading your meal plans…" /> : <>
      <div className="subscription-plans">{plans.map((plan) => <article className="subscription-plan" key={plan.id}>
        <span className="plan-duration"><Clock3 size={14} /> {plan.durationDays} {plan.durationDays === 1 ? "day" : "days"}</span>
        <h2>{plan.name} <em>table.</em></h2>
        <p>{plan.description}</p>
        <strong className="plan-price">{formatINR(plan.price)}<small> / plan</small></strong>
        <ul><li><Check size={15} /> {plan.durationDays} freshly planned meal{plan.durationDays === 1 ? "" : "s"}</li><li><Check size={15} /> One meal per day</li><li><Check size={15} /> Manage or cancel anytime</li></ul>
        <button className="button button-dark" disabled={Boolean(busy)} onClick={() => subscribe(plan)}>{busy === plan.id ? "Starting plan…" : "Subscribe to this plan"}</button>
      </article>)}</div>
      <section className="dashboard-section">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR MEAL RHYTHM</div><h2>My <em>subscriptions.</em></h2></div></div>
        {subscriptions.length ? <div className="subscription-list">{subscriptions.map((subscription) => <article key={subscription._id} className="subscription-row"><span className={`subscription-status ${subscription.status}`}>{subscription.status}</span><div><strong>{subscription.plan[0].toUpperCase() + subscription.plan.slice(1)} plan</strong><small>Started {new Date(subscription.startsAt).toLocaleDateString()} · Ends {new Date(subscription.endsAt).toLocaleDateString()}</small></div><b>{formatINR(subscription.price)}</b>{subscription.status === "active" && <button className="text-link" disabled={Boolean(busy)} onClick={() => cancel(subscription._id)}>{busy === subscription._id ? "Updating…" : "Cancel plan"}</button>}</article>)}</div> : <div className="empty-state compact-empty"><span><PackageCheck size={22} /></span><h3>No active meal plans</h3><p>Choose a daily, weekly or monthly plan above when you’re ready.</p></div>}
      </section>
    </>}
  </main>;
}
