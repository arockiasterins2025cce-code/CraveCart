import { ArrowRight, PiggyBank, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import Loading from "../components/Loading";
import { formatINR } from "../utils/currency";

const presets = [50, 100, 150, 200];

export default function BudgetMeals() {
  const [budget, setBudget] = useState(100);
  const [custom, setCustom] = useState("");
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get("/foods", { params: { maxPrice: budget } })
      .then(({ data }) => { if (active) setFoods(data.foods); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [budget]);

  function applyCustomBudget(event) {
    event.preventDefault();
    const value = Number(custom);
    if (Number.isFinite(value) && value >= 1 && value <= 10000) setBudget(value);
  }

  return <main className="section feature-page budget-page">
    <div className="feature-hero">
      <span className="feature-icon"><PiggyBank size={24} /></span>
      <div className="eyebrow"><span className="eyebrow-line" /> SMART EATS, SMART SPENDS</div>
      <h1>Make room for <em>more.</em></h1>
      <p>Tell us your budget and we’ll find delicious dishes that fit. No surprises, just good choices.</p>
    </div>
    <section className="budget-picker" aria-label="Choose your meal budget">
      <div><strong>What’s your budget?</strong><small>Showing dishes priced at or below your limit</small></div>
      <div className="budget-options">{presets.map((amount) => <button key={amount} className={budget === amount ? "budget-chip active" : "budget-chip"} onClick={() => { setBudget(amount); setCustom(""); }}>{formatINR(amount)}</button>)}</div>
      <form className="custom-budget-form" onSubmit={applyCustomBudget}>
        <label htmlFor="custom-budget">Custom budget</label>
        <input id="custom-budget" type="number" min="1" max="10000" step="1" value={custom} onChange={(event) => setCustom(event.target.value)} placeholder="Enter rupees" />
        <button className="button button-dark" type="submit">Apply</button>
      </form>
    </section>
    <div className="budget-result-heading"><span><Sparkles size={16} /> Your limit: <strong>{formatINR(budget)}</strong></span><small>{foods.length} affordable {foods.length === 1 ? "pick" : "picks"}</small></div>
    {loading ? <Loading label="Finding delicious deals…" /> : error ? <div className="error-banner" role="alert">{error}</div> : foods.length ? <div className="food-grid budget-food-grid">{foods.map((food, index) => <article className="budget-food-item" key={food._id}><FoodCard food={food} index={index} /><p className="remaining-budget">You’ll have <strong>{formatINR(Math.max(0, budget - food.price))}</strong> left</p></article>)}</div> : <div className="empty-state"><span>🥣</span><h3>No dishes at this price yet</h3><p>Try a higher budget or explore all our freshly made dishes.</p><Link to="/menu" className="button button-outline">Browse the full menu <ArrowRight size={15} /></Link></div>}
  </main>;
}
