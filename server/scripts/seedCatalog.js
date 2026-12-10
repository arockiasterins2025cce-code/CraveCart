import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "../config/db.js";
import Category from "../models/Category.js";
import Food from "../models/Food.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });
dotenv.config();

const catalog = [
  { name: "Pizza", emoji: "🍕", dishes: [
    ["Garden Margherita", "San Marzano tomato, creamy mozzarella, fresh basil and a little olive oil.", 199, "photo-1513104890138-7c749659a591", true],
    ["Roasted Mushroom", "Roasted wild mushrooms, fontina, thyme and a bright finish of lemon.", 249, "photo-1579751626657-72bc17010498", false]
  ] },
  { name: "Burgers", emoji: "🍔", dishes: [
    ["The Good Burger", "Grass-fed beef, aged cheddar, crisp lettuce and our house-made special sauce.", 229, "photo-1568901346375-23c9450c58cd", true],
    ["Crispy Chicken Club", "Buttermilk-fried chicken, pickles, slaw and a soft toasted brioche bun.", 199, "photo-1606755962773-d324e0a13086", false]
  ] },
  { name: "Salads", emoji: "🥗", dishes: [
    ["Green Goddess Bowl", "Avocado, chickpeas, crunchy greens, herbs and a lemon tahini dressing.", 179, "photo-1512621776951-a57141f2eefd", true],
    ["Market Harvest Bowl", "Seasonal grains, roasted vegetables, greens and maple mustard vinaigrette.", 189, "photo-1547592180-85f173990554", false]
  ] },
  { name: "Desserts", emoji: "🍰", dishes: [
    ["Chocolate Cloud Cake", "Dark chocolate cake, soft vanilla cream and a pinch of flaky sea salt.", 129, "photo-1578985545062-69928b1d9587", true],
    ["Berry Cheesecake", "Silky baked cheesecake with a bright mix of seasonal berries.", 139, "photo-1533134242443-d4fd215305ad", false]
  ] },
  { name: "Biriyani", emoji: "🍛", dishes: [
    ["Chicken Dum Biriyani", "Long-grain rice slow-cooked with marinated chicken, mint, fried onion and warm spices.", 240, "https://images.pexels.com/photos/4224304/pexels-photo-4224304.jpeg?auto=compress&cs=tinysrgb&w=900", true],
    ["Ambur Mutton Biriyani", "A Tamil-style seeraga samba biriyani with tender mutton and a gently spiced masala.", 290, "https://images.pexels.com/photos/9609856/pexels-photo-9609856.jpeg?auto=compress&cs=tinysrgb&w=900", false],
    ["Seeraga Samba Vegetable Biriyani", "Fragrant seeraga samba rice cooked with seasonal vegetables, herbs and whole spices.", 180, "https://images.pexels.com/photos/37303308/pexels-photo-37303308.jpeg?auto=compress&cs=tinysrgb&w=900", true]
  ] },
  { name: "Tiffin", emoji: "🥞", dishes: [
    ["Idli with Sambar", "Four soft steamed idlis served with lentil sambar and coconut chutney.", 65, "https://images.pexels.com/photos/31199041/pexels-photo-31199041.jpeg?auto=compress&cs=tinysrgb&w=900", true],
    ["Ghee Roast Dosa", "Crisp rice-and-lentil dosa brushed with ghee, served with sambar and chutney.", 125, "https://images.pexels.com/photos/12392915/pexels-photo-12392915.jpeg?auto=compress&cs=tinysrgb&w=900", true],
    ["Ven Pongal", "Comforting rice and moong dal pongal tempered with pepper, cumin, ginger and ghee.", 95, "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Aesthetic_Ven_Pongal.jpg/960px-Aesthetic_Ven_Pongal.jpg", false],
    ["Kuzhi Paniyaram", "Six golden, bite-sized rice-and-lentil paniyaram with onion, curry leaves and chutney.", 100, "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Kuzhi_Paniyaram.jpg/960px-Kuzhi_Paniyaram.jpg", false]
  ] },
  { name: "Rice & Meals", emoji: "🍚", dishes: [
    ["Tamil Nadu Veg Meals", "A homestyle spread of rice, sambar, rasam, vegetables, appalam and curd.", 180, "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Lunch_Meals.jpg/960px-Lunch_Meals.jpg", true],
    ["Chettinad Chicken Curry with Rice", "Peppery Chettinad chicken curry with steamed rice and a side of onion.", 240, "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/CHICKEN_CHETTINAD_-_Mini_Madras_2026-03-13.jpg/960px-CHICKEN_CHETTINAD_-_Mini_Madras_2026-03-13.jpg", true],
    ["Lemon Rice with Potato Fry", "Tangy lemon rice tempered with mustard and curry leaves, paired with crisp potato fry.", 110, "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Chitranna_%28Lemon_Rice%29_prepared_by_an_indian_woman.jpg/960px-Chitranna_%28Lemon_Rice%29_prepared_by_an_indian_woman.jpg", false],
    ["Curd Rice with Pickle", "Cool, creamy curd rice finished with a South Indian tempering and pickle.", 85, "https://images.pexels.com/photos/29684991/pexels-photo-29684991.jpeg?auto=compress&cs=tinysrgb&w=900", false]
  ] },
  { name: "Snacks", emoji: "🥟", dishes: [
    ["Medhu Vadai", "Two crisp-edged, fluffy urad dal vadai served with coconut chutney.", 50, "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Aesthetic_Medu_Vadai.jpg/960px-Aesthetic_Medu_Vadai.jpg", false],
    ["Chicken 65", "Tamil-style boneless chicken bites tossed with curry leaves, chilli and spices.", 190, "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Chicken_65-Aasife_Biryani.jpg/960px-Chicken_65-Aasife_Biryani.jpg", true],
    ["Kothu Parotta", "Chopped flaky parotta stir-fried with egg, onion, salna and house masala.", 180, "https://images.pexels.com/photos/35071814/pexels-photo-35071814.jpeg?auto=compress&cs=tinysrgb&w=900", true]
  ] },
  { name: "Sweets & Drinks", emoji: "☕", dishes: [
    ["Madurai Jigarthanda", "A chilled Madurai classic with milk, almond gum, nannari and ice cream.", 95, "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Jigarthanda.JPG/960px-Jigarthanda.JPG", true],
    ["South Indian Filter Coffee", "Fresh decoction blended with hot milk and served the traditional way.", 45, "https://images.pexels.com/photos/38201891/pexels-photo-38201891.png?auto=compress&cs=tinysrgb&w=900", false],
    ["Sakkarai Pongal", "Sweet rice and moong dal cooked with jaggery, ghee, cashews and cardamom.", 80, "https://images.pexels.com/photos/30519625/pexels-photo-30519625.jpeg?auto=compress&cs=tinysrgb&w=900", false]
  ] }
];

const legacyImageCorrections = [
  { name: "Chicken Dum Biriyani", legacyPhotoIds: ["1640777"] },
  { name: "Ambur Mutton Biriyani", legacyPhotoIds: ["958545"] },
  { name: "Seeraga Samba Vegetable Biriyani", legacyPhotoIds: ["4331489"] },
  { name: "Idli with Sambar", legacyPhotoIds: ["5848493"] },
  { name: "Ghee Roast Dosa", legacyPhotoIds: ["1640777"] },
  { name: "Ven Pongal", legacyPhotoIds: ["958545"] },
  { name: "Kuzhi Paniyaram", legacyPhotoIds: ["5848493"] },
  { name: "Tamil Nadu Veg Meals", legacyPhotoIds: ["4331489", "35539324"] },
  { name: "Chettinad Chicken Curry with Rice", legacyPhotoIds: ["958545", "29684985"] },
  { name: "Lemon Rice with Potato Fry", legacyPhotoIds: ["1640777"] },
  { name: "Curd Rice with Pickle", legacyPhotoIds: ["5848493"] },
  { name: "Medhu Vadai", legacyPhotoIds: ["5848493"] },
  { name: "Chicken 65", legacyPhotoIds: ["4331489"] },
  { name: "Kothu Parotta", legacyPhotoIds: ["1640777"] },
  { name: "Madurai Jigarthanda", legacyPhotoIds: ["461198"] },
  { name: "South Indian Filter Coffee", legacyPhotoIds: ["461198"] },
  { name: "Sakkarai Pongal", legacyPhotoIds: ["958545"] }
];

const legacyPriceCorrections = [
  { name: "Chocolate Cloud Cake", legacyPrice: 9, price: 129 },
  { name: "Green Goddess Bowl", legacyPrice: 13, price: 179 },
  { name: "The Good Burger", legacyPrice: 16, price: 229 },
  { name: "Garden Margherita", legacyPrice: 14.5, price: 199 },
  { name: "Berry Cheesecake", legacyPrice: 8.5, price: 139 },
  { name: "Market Harvest Bowl", legacyPrice: 14, price: 189 },
  { name: "Crispy Chicken Club", legacyPrice: 15, price: 199 },
  { name: "Roasted Mushroom", legacyPrice: 17, price: 249 }
];

try {
  await connectDatabase();
  const seededImages = new Map();
  for (const entry of catalog) {
    const slug = entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const category = await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name: entry.name, slug, emoji: entry.emoji } },
      { upsert: true, new: true, runValidators: true }
    );
    for (const [name, description, price, photo, popular] of entry.dishes) {
      const image = photo.startsWith("http") ? photo : `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=85`;
      seededImages.set(name, image);
      await Food.findOneAndUpdate(
        { name, vendor: null },
        {
          $setOnInsert: {
            name, description, price, popular, category: category._id,
            image
          }
        },
        { upsert: true, new: true, runValidators: true }
      );
    }
  }
  let correctedImages = 0;
  for (const correction of legacyImageCorrections) {
    const image = seededImages.get(correction.name);
    if (!image) throw new Error(`Missing seeded image for ${correction.name}`);
    for (const legacyPhotoId of correction.legacyPhotoIds) {
      const legacyImage = `https://images.pexels.com/photos/${legacyPhotoId}/pexels-photo-${legacyPhotoId}.jpeg?auto=compress&cs=tinysrgb&w=900`;
      const result = await Food.updateOne(
        { name: correction.name, vendor: null, image: legacyImage },
        { $set: { image } }
      );
      correctedImages += result.modifiedCount;
    }
  }
  let correctedPrices = 0;
  for (const correction of legacyPriceCorrections) {
    const result = await Food.updateOne(
      { name: correction.name, vendor: null, price: correction.legacyPrice },
      { $set: { price: correction.price } }
    );
    correctedPrices += result.modifiedCount;
  }
  console.log(`Starter categories and dishes are ready. Corrected ${correctedImages} legacy dish images and ${correctedPrices} legacy INR prices.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  const mongoose = await import("mongoose");
  await mongoose.default.disconnect();
}
