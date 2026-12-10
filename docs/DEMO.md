# Demo guide

1. Start MongoDB.
2. Copy `backend/.env.example` to `backend/.env` and set a 32-character JWT secret.
3. Run `npm run create-admin --workspace=backend`.
4. Run `npm run seed:catalog`.
5. Run `npm run dev`.
6. Demonstrate customer signup, browse/search, cart and checkout.
7. Demonstrate vendor signup and wait for admin approval.
8. Demonstrate vendor food CRUD and order status updates.
9. Demonstrate admin approvals and management views.
10. Demonstrate live order status, AI recommendations and password recovery when SMTP is configured.
