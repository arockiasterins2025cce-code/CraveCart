import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Clock3, Leaf, Search, ShieldCheck, Sparkles, UsersRound, Wallet } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import Loading from "../components/Loading";

const categoryColors = ["#fce9d8", "#ecf3df", "#f7e7e5", "#e7edf5", "#f5efd7", "#eee6f5"];

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [foodResponse, categoryResponse] = await Promise.all([api.get("/foods"), api.get("/categories")]);
      setFoods(foodResponse.data.foods);
      setCategories(categoryResponse.data.categories);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadHome(); }, [loadHome]);

  function searchMenu(event) {
    event.preventDefault();
    navigate(`/menu${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> CRAVINGS MADE SMART</div>
          <h1>Good food.<br /><span>Good choices.</span></h1>
          <p>Find something delicious for every budget, share a group order, or discover dishes made by local home chefs.</p>
          <form className="hero-search" onSubmit={searchMenu}>
            <Search size={19} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="What are you craving today?" aria-label="Search dishes" />
            <button type="submit" className="button button-dark">Find food <ArrowRight size={16} /></button>
          </form>
          <div className="hero-trust"><span><span className="trust-dot" /> Fresh, always</span><span><Clock3 size={15} /> At your door in 30 min</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo">
            <img className="hero-photo-thumb" src="https://images.pexels.com/photos/9609840/pexels-photo-9609840.jpeg?auto=compress&cs=tinysrgb&w=700" alt="Chicken biryani with grilled chicken and raita" />
          </div>
          <div className="hero-floating-note"><span className="note-icon"><Sparkles size={17} /></span><span><strong>Made with love</strong><small>and the freshest ingredients</small></span></div>
          <div className="hero-rating"><span>★★★★★</span><strong>4.9</strong><small>loved by local foodies</small></div>
          <span className="hero-scribble">made for<br />the moments</span>
        </div>
        <a href="#discover" className="hero-scroll"><ArrowDown size={14} /> SCROLL TO EXPLORE</a>
      </section>

      <section className="benefit-strip">
        <span><Leaf size={17} /> Fresh from local kitchens</span><i /><span><Clock3 size={17} /> Fast, thoughtful delivery</span><i /><span><ShieldCheck size={17} /> A little joy in every bite</span>
      </section>

      <section className="section smart-features">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR CRAVINGS, YOUR WAY</div><h2>More than <em>just a menu.</em></h2></div></div>
        <div className="smart-feature-grid">
          <Link to="/budget"><span><Wallet size={20} /></span><strong>Budget meals</strong><small>Delicious dishes at ₹50, ₹100, ₹150 and ₹200.</small><ArrowRight size={15} /></Link>
          <Link to="/subscriptions"><span><CalendarDays size={20} /></span><strong>Student meal plans</strong><small>Daily, weekly and monthly plans that make life easier.</small><ArrowRight size={15} /></Link>
          <Link to="/groups"><span><UsersRound size={20} /></span><strong>Group ordering</strong><small>Pick together, see everyone’s total and order as one.</small><ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="section category-section" id="discover">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div><h2>What sounds <em>good?</em></h2></div><Link className="text-link" to="/menu">Explore the menu <ArrowUpRight size={16} /></Link></div>
        {categories.length > 0 ? <div className="category-grid">{categories.map((category, index) => <Link to={`/menu?category=${encodeURIComponent(category.slug)}`} className="category-tile" key={category._id} style={{ "--category-color": categoryColors[index % categoryColors.length] }}><span>{category.emoji}</span><strong>{category.name}</strong><small>Find your favorite <ArrowRight size={12} /></small></Link>)}</div> : !loading && <p className="muted-copy">Our kitchen is getting ready. Check back soon for fresh picks.</p>}
      </section>

      <section className="section featured-section">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE CROWD-PLEASERS</div><h2>Today’s <em>favorites</em></h2></div><Link className="text-link" to="/menu">See everything <ArrowUpRight size={16} /></Link></div>
        {loading ? <Loading /> : error ? <div className="error-banner" role="alert">{error}<button type="button" className="retry-button" onClick={loadHome}>Try again</button></div> : foods.length ? <div className="food-grid">{foods.slice(0, 4).map((food, index) => <FoodCard key={food._id} food={food} index={index} />)}</div> : <div className="empty-state"><span>🍴</span><h3>The menu is warming up</h3><p>Our admin can add delicious dishes from the dashboard.</p></div>}
      </section>

      <section className="promo-band"><div className="promo-orbit">✳</div><div><div className="eyebrow"><span className="eyebrow-line" /> A LITTLE SOMETHING EXTRA</div><h2>First order?<br /><em>Make it a good one.</em></h2><p>Explore our menu and find your new favorite bite.</p><Link to="/menu" className="button button-light">Find your flavor <ArrowRight size={16} /></Link></div><div className="promo-image"><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=760&q=85" alt="Colorful fresh meal bowl" /></div></section>
      <footer className="site-footer"><Link to="/" className="brand"><span className="brand-mark"><span>✳</span></span><span>crave<span className="brand-accent">cart</span><small>GOOD FOOD, GOOD MOOD</small></span></Link><p>Made for the moments that matter. © {new Date().getFullYear()} CraveCart.</p><Link to="/menu" className="text-link">Order something lovely <ArrowRight size={15} /></Link></footer>
    </main>
  );
}
