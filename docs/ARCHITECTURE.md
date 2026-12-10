# CraveCart architecture

## Module hierarchy

- Presentation: React/Vite pages and reusable components.
- State: Auth and Cart contexts plus central Axios client.
- API: Express routes grouped by auth, catalogue, cart, orders, vendor, admin, uploads and AI.
- Domain: Mongoose models and server-side pricing/pricing and password utilities.
- Services: email, Cloudinary, Socket.io, and configurable AI provider.
- Persistence: MongoDB collections.

## System diagram

```text
React Client
  | HttpOnly cookie / Axios
Express API
  |- Authentication and RBAC
  |- Zod validation
  |- Catalogue/cart/order controllers
  |- Cloudinary uploads
  |- Socket.io server
  |- MongoDB catalogue context + AI proxy
MongoDB
Cloudinary
External AI provider (optional)
```
