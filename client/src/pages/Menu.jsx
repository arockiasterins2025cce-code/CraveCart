import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import Loading from "../components/Loading";

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data.categories)).catch((requestError) => setError(getErrorMessage(requestError)));
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      setSearchParams(params, { replace: true });
      api.get("/foods", { params })
        .then(({ data }) => { setFoods(data.foods); setError(""); })
        .catch((requestError) => setError(getErrorMessage(requestError)))
        .finally(() => setLoading(false));
    }, search ? 220 : 0);
    return () => window.clearTimeout(timer);
  }, [search, category, setSearchParams]);

  return (
    <main className="menu-page section">
      <div className="menu-intro"><div className="eyebrow"><span className="eyebrow-line" /> THE MENU</div><h1>Made to make<br /><em>your day.</em></h1><p>Good ingredients, great people, really good food. Take your pick.</p></div>
      <div className="menu-controls">
        <label className="menu-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the menu…" aria-label="Search menu" />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={16} /></button>}</label>
        <div className="filter-label"><SlidersHorizontal size={15} /> FILTER</div>
        <div className="category-filters"><button className={!category ? "filter-chip active" : "filter-chip"} onClick={() => setCategory("")}>Everything</button>{categories.map((item) => <button key={item._id} className={category === item.slug ? "filter-chip active" : "filter-chip"} onClick={() => setCategory(category === item.slug ? "" : item.slug)}>{item.emoji} {item.name}</button>)}</div>
      </div>
      {loading ? <Loading /> : error ? <div className="error-banner">{error}</div> : foods.length ? <><div className="results-caption">{foods.length} lovely {foods.length === 1 ? "dish" : "dishes"}{search && <> matching <strong>“{search}”</strong></>}</div><div className="food-grid">{foods.map((food, index) => <FoodCard key={food._id} food={food} index={index} />)}</div></> : <div className="empty-state"><span>🔎</span><h3>No dishes found</h3><p>Try a different search or pick another category.</p><button className="button button-outline" onClick={() => { setSearch(""); setCategory(""); }}>Clear filters</button></div>}
    </main>
  );
}
