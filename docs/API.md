# API documentation

## Authentication

| Method | Endpoint | Role |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/forgot-password` | Public |
| POST | `/api/auth/reset-password` | Public |

## Core endpoints

| Area | Endpoint prefix | Roles |
|---|---|---|
| Foods | `/api/foods` | Read public; vendor/admin write |
| Categories | `/api/categories` | Read public; admin write |
| Cart | `/api/cart` | Customer |
| Orders | `/api/orders` | Customer/vendor/admin with ownership rules |
| Profile | `/api/profile` | Authenticated owner |
| Subscriptions | `/api/subscriptions` | Customer |
| Groups | `/api/groups` | Customer |
| Reviews | `/api/reviews` | Customer for verified purchases |
| Vendor | `/api/vendor` | Approved vendor/admin |
| Admin | `/api/admin` | Admin |
| Uploads | `/api/uploads` | Approved vendor/admin |
| AI | `/api/ai` | Authenticated |

Responses use JSON objects and explicit HTTP status codes. Validation failures include `success`, `message`, and `errors`.
