import { ArrowUpRight, Clock3, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/currency";

export default function FoodCard({ food, index = 0 }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  async function addItem(event) {
    event.preventDefault();
    if (await add(food)) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1200);
    }
  }

  return (
    <article className="food-card" style={{ "--card-delay": `${index * 70}ms` }}>
      <Link to={`/menu/${food._id}`} className="food-image-wrap">
        <img src={food.image} alt={food.name} loading="lazy" />
        {food.popular && <span className="food-badge"><Star size={12} fill="currentColor" /> Popular</span>}
        <span className="food-open"><ArrowUpRight size={17} /></span>
      </Link>0
      <div className="food-card-info">
        <div className="food-card-meta"><span>{food.category?.name || "Fresh favorite"}</span><span><Clock3 size={13} /> 20–30 min</span></div>
        <div className="food-title-row"><Link to={`/menu/${food._id}`}><h3>{food.name}</h3></Link><strong>{formatINR(food.price)}</strong></div>
        <p>{food.description}</p>
        <button className={`add-button${added ? " is-added" : ""}`} onClick={addItem}>{added ? "Added to cart" : <><Plus size={16} /> Add to cart</>}</button>
      </div>
    </article>
  );
}
