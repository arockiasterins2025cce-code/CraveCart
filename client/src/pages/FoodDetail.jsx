import { ArrowLeft, ArrowRight, Clock3, Heart, Plus, Star } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useCart } from "../context/CartContext";
import Loading from "../components/Loading";
import { formatINR } from "../utils/currency";
import { useAuth } from "../context/AuthContext";

export default function FoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { user } = useAuth();
  const [food, setFood] = useState(null);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");

  useEffect(() => {
    api.get(`/foods/${id}`).then(({ data }) => setFood(data.food)).catch((requestError) => setError(getErrorMessage(requestError)));
  }, [id]);

  useEffect(() => {
    if (user?.role !== "customer") {
      setFavorite(false);
      setFavoriteError("");
      return;
    }
    api.get("/profile")
      .then(({ data }) => setFavorite(data.user.favorites.some((item) => item._id === id)))
      .catch((requestError) => setFavoriteError(getErrorMessage(requestError)));
  }, [id, user?.id, user?.role]);

  if (error) return <main className="section"><div className="error-banner">{error}</div><Link to="/menu" className="text-link"><ArrowLeft size={15} /> Back to menu</Link></main>;
  if (!food) return <Loading />;
  async function addItem() {
    await add(food);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }
  async function toggleFavorite() {
    if (!user) {
      navigate("/signin", { state: { from: { pathname: `/menu/${id}` } } });
      return;
    }
    if (user.role !== "customer") return;
    setFavoriteError("");
    try {
      if (favorite) await api.delete(`/profile/favorites/${id}`);
      else await api.post(`/profile/favorites/${id}`);
      setFavorite(!favorite);
    } catch (requestError) {
      setFavoriteError(getErrorMessage(requestError));
    }
  }
  return <main className="detail-page section"><Link to="/menu" className="back-link"><ArrowLeft size={15} /> Back to the menu</Link><div className="detail-layout"><div className="detail-image"><img src={food.image} alt={food.name} /></div><div className="detail-copy"><div className="eyebrow"><span className="eyebrow-line" /> {food.homemade ? "HOMEMADE" : food.category?.name || "MADE FRESH"}</div><h1>{food.name}</h1><div className="detail-rating"><span><Star size={15} fill="currentColor" /> 4.9</span> <i /> <Clock3 size={15} /> 20–30 min</div><p>{food.description}</p><div className="detail-price">{formatINR(food.price)}</div><div className="detail-actions"><button className="button button-dark detail-add" onClick={addItem}>{added ? "Added to your cart" : <>Add to your cart <Plus size={17} /></>}</button>{(!user || user.role === "customer") && <button className={`favorite-button${favorite ? " active" : ""}`} onClick={toggleFavorite} aria-label={favorite ? "Remove from favorites" : "Add to favorites"}><Heart size={18} fill={favorite ? "currentColor" : "none"} /></button>}</div>{favoriteError && <div className="error-banner" role="alert">{favoriteError}</div>}<div className="detail-note">✳ &nbsp;Freshly prepared, just for you.</div><button className="text-link detail-continue" onClick={() => navigate("/cart")}>Ready to check out? <ArrowRight size={15} /></button></div></div></main>;
}
