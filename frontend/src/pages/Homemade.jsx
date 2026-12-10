import { HeartHandshake, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import Loading from "../components/Loading";

export default function Homemade() {
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get("/foods", { params: { homemade: true, ...(search.trim() ? { search: search.trim() } : {}) } })
      .then(({ data }) => { if (active) setFoods(data.foods); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);

  return <main className="section feature-page homemade-page">
    <div className="feature-hero">
      <span className="feature-icon"><HeartHandshake size={24} /></span>
      <div className="eyebrow"><span className="eyebrow-line" /> FROM OUR HOME KITCHENS</div>
      <h1>A little more <em>homemade.</em></h1>
      <p>Discover comforting, small-batch dishes made by local home chefs and approved kitchens.</p>
      <Link to="/signup" className="text-link">Cook from home? Join as a vendor →</Link>
    </div>
    <label className="menu-search marketplace-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search homemade dishes…" aria-label="Search homemade food" /></label>
    {loading ? <Loading label="Finding home-kitchen favorites…" /> : error ? <div className="error-banner" role="alert">{error}</div> : foods.length ? <div className="food-grid homemade-grid">{foods.map((food, index) => <div key={food._id}><FoodCard food={food} index={index} />{food.vendor?.name && <p className="chef-credit">Made with care by {food.vendor.name}</p>}</div>)}</div> : <div className="empty-state"><span>🍲</span><h3>The home kitchen is warming up</h3><p>Approved chefs’ dishes will appear here as soon as they’re available.</p></div>}
  </main>;
}
