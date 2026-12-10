# CraveCart checklist status

Statuses are evidence-based. Deployment items remain Pending because deployment is intentionally excluded.

| ID | Requirement | Status | Evidence | Remaining work |
|---|---|---|---|---|
| A1 | Problem statement | Completed | [README.md](README.md) | None |
| A2 | Project objectives | Completed | [README.md](README.md) | None |
| A3 | Scope and exclusions | Completed | [README.md](README.md) | None |
| A4 | Functional requirements | Completed | [README.md](README.md) | Validate against final UI |
| A5 | At least six must-have features | Completed | Existing menu/cart/order/vendor/admin implementation | Re-run demo |
| A6 | Target users and roles | Completed | [README.md](README.md) | None |
| B1 | Module hierarchy | Completed | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | None |
| B2 | React/Vite architecture | Completed | [client/src/](client/src/) | None |
| B3 | Express modular routes | Completed | [server/routes/](server/routes/) | Controller/service extraction remains partial |
| B4 | Model separation | Completed | [server/models/](server/models/) | Some route logic can remain |
| B5 | Middleware separation | Completed | [server/middleware/](server/middleware/) | None |
| B6 | System architecture diagram | Completed | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | None |
| B7 | At least six modules | Completed | Menu, cart, orders, vendor, admin, AI, groups and subscriptions | None |
| C1 | MongoDB database design | Completed | [server/models/](server/models/) | Verify Atlas indexes |
| C2 | At least eight collections | Completed | 13 Mongoose models | Seed/create all demo data |
| C3 | Schema validation and enums | Completed | Mongoose schemas | Expanded cross-field validation |
| C4 | ObjectId relationships | Completed | Orders, users, foods and vendors | Some legacy embedded fields remain |
| C5 | Ownership keys | Partially Completed | User-owned orders/carts and vendor-owned food | Tenant/workspace key on all private collections |
| C6 | ER diagram | Completed | [docs/DATABASE.md](docs/DATABASE.md) | None |
| C7 | Data dictionary | Partially Completed | [docs/DATABASE.md](docs/DATABASE.md) | Expand field-level table |
| D1 | Gitignore and secret protection | Completed | [.gitignore](.gitignore) | Audit Git history |
| D2 | Environment examples | Completed | [.env.example](.env.example), [server/.env.example](server/.env.example) | None |
| D3 | Root workspace scripts | Completed | [package.json](package.json) | None |
| D4 | Dependency manifests | Completed | [package.json](package.json), [server/package.json](server/package.json), [client/package.json](client/package.json) | Resolve npm audit findings |
| D5 | Development setup | Completed | [README.md](README.md) | Mongo DB availability varies |
| D6 | Reconstruction log | Completed | [RECONSTRUCTION_LOG.md](RECONSTRUCTION_LOG.md) | Update after verification |
| D7 | Repository release hygiene | Pending | No remote operations requested | Git history secret scan |
| E1 | Responsive React UI | Completed | [client/src/styles.css](client/src/styles.css) | Device matrix testing |
| E2 | React Router protected routes | Completed | [client/src/App.jsx](client/src/App.jsx), [client/src/components/RouteGuards.jsx](client/src/components/RouteGuards.jsx) | None |
| E3 | Role navigation | Completed | [client/src/](client/src/) | Validate every role |
| E4 | Reusable components | Completed | [client/src/components/](client/src/components/) | None |
| E5 | Loading and empty/error states | Partially Completed | Existing components/pages | Add consistently to every page |
| E6 | React Hook Form and Zod | Completed | [client/src/pages/AuthPage.jsx](client/src/pages/AuthPage.jsx) | Add to remaining forms |
| E7 | Central Axios instance | Completed | [client/src/services/api.js](client/src/services/api.js) | None |
| F1 | REST route structure | Completed | [server/routes/](server/routes/) | None |
| F2 | Server Zod validation | Completed | [server/middleware/validate.js](server/middleware/validate.js), auth/AI routes | Apply to every write route |
| F3 | Central error handling | Completed | [server/middleware/errors.js](server/middleware/errors.js) | None |
| F4 | Pagination and filtering | Partially Completed | Food/order route filtering exists | Standardize all list APIs |
| F5 | Consistent JSON status | Partially Completed | Most routes | Normalize all legacy responses |
| F6 | CRUD core entities | Completed | Existing REST routes | Verify edge cases |
| F7 | Health endpoint | Completed | [server/server.js](server/server.js) | Docker health check verification |
| G1 | HttpOnly cookie JWT | Completed | [server/routes/auth.js](server/routes/auth.js) | None |
| G2 | Password hashing 12 rounds | Completed | [server/models/User.js](server/models/User.js) | None |
| G3 | Strong password policy | Completed | [server/routes/auth.js](server/routes/auth.js) | Client policy aligned |
| G4 | Account lockout | Completed | [server/models/User.js](server/models/User.js), [server/routes/auth.js](server/routes/auth.js) | Live Mongo verification |
| G5 | Role authorization | Completed | [server/middleware/auth.js](server/middleware/auth.js) | Audit every route |
| G6 | Object-level authorization | Completed | [server/routes/orders.js](server/routes/orders.js) | Audit vendor/admin/user routes |
| G7 | Logout/session invalidation | Partially Completed | [server/routes/auth.js](server/routes/auth.js), Session model | Persist and revoke session IDs |
| H1 | Live order tracking | Partially Completed | [server/routes/orders.js](server/routes/orders.js) | Add client Socket listener |
| H2 | Socket rooms and JWT auth | Completed | [server/server.js](server/server.js) | Live end-to-end verification |
| H3 | Cloudinary upload | Partially Completed | [server/routes/uploads.js](server/routes/uploads.js) | Credential live verification |
| H4 | AI recommendations | Completed | [server/routes/ai.js](server/routes/ai.js) | External provider live verification |
| H5 | Mongo catalogue-grounded RAG | Partially Completed | [server/routes/ai.js](server/routes/ai.js) | Embeddings/Atlas Vector Search index |
| H6 | Pinecone/provider configuration | Pending | Environment names documented | Real provider credentials and connection |
| I1 | Helmet | Completed | [server/server.js](server/server.js) | None |
| I2 | Restricted CORS credentials | Completed | [server/server.js](server/server.js) | Production origin verification |
| I3 | NoSQL injection/HPP protection | Completed | [server/server.js](server/server.js) | Broader route testing |
| I4 | Upload MIME/size validation | Completed | [server/routes/uploads.js](server/routes/uploads.js) | Cloud live test |
| I5 | CSRF/SameSite protection | Partially Completed | CORS and cookie SameSite | Add signed CSRF token |
| I6 | SSRF protection | Pending | No server-side arbitrary URL fetching | Outbound allowlist if fetching is added |
| I7 | Audit logs | Partially Completed | [server/models/AuditLog.js](server/models/AuditLog.js) | Record login/admin actions |
| J1 | Jest/Supertest dependencies | Completed | [server/package.json](server/package.json) | Add HTTP integration suite |
| J2 | At least 15 automated tests | Completed | [server/tests/](server/tests/) | Run and report real results |
| J3 | Registration/login tests | Pending | Existing password/reset unit tests | Add HTTP integration cases |
| J4 | Role/authorization tests | Pending | Validation and schema unit tests | Add HTTP role cases |
| J5 | Food/order CRUD tests | Pending | Implemented routes | Add HTTP CRUD cases |
| J6 | Postman collection | Pending | [docs/API.md](docs/API.md) | Export `postman_collection.json` |
| K1 | Frontend Dockerfile | Completed | [Dockerfile](Dockerfile) | Build verification |
| K2 | Backend Docker image | Completed | [Dockerfile](Dockerfile) | Build verification |
| K3 | Multi-stage Docker build | Completed | [Dockerfile](Dockerfile) | None |
| K4 | Non-root Docker user | Completed | [Dockerfile](Dockerfile) | None |
| K5 | Docker Compose | Completed | [docker-compose.yml](docker-compose.yml) | End-to-end container run |
| K6 | GitHub Actions CI | Completed | [.github/workflows/ci.yml](.github/workflows/ci.yml) | Remote execution excluded |
| K7 | Deployment | Pending | Explicitly excluded | Vercel/Render/HTTPS intentionally not performed |
| L1 | README | Completed | [README.md](README.md) | None |
| L2 | Problem statement/overview | Completed | [README.md](README.md) | None |
| L3 | Installation guide | Completed | [README.md](README.md) | None |
| L4 | API documentation | Completed | [docs/API.md](docs/API.md) | Postman export |
| L5 | Security and WAPT documentation | Completed | [docs/SECURITY.md](docs/SECURITY.md) | Manual WAPT execution |
| L6 | Demo guide | Completed | [docs/DEMO.md](docs/DEMO.md) | Live walkthrough evidence |
