# Database design

## Existing and added collections

Users, Vendors, Foods, Categories, Orders, Reviews, Subscriptions, Payments, Notifications, Carts, Sessions, GroupOrders, AuditLogs.

## Cardinality

- User 1:N Orders
- User 1:1 Cart
- User 1:1 Vendor profile
- Vendor 1:N Foods
- Food 1:N Reviews
- Category 1:N Foods
- Order 1:N Order items
- Order 1:1 Payment
- GroupOrder 1:N Group members/selections

## Deletion behaviour

User data is kept for order/report integrity. Private data access is denied by ownership filters. Foods are removed by vendor/admin operations. Audit records are retained. Sessions expire through TTL. Orders remain for transaction history.

## ER diagram

```text
[User] 1--1 [Cart] 1--N [Food]
  |1
  +--N [Order] 1--1 [Payment]
  |1
  +--1 [Vendor] 1--N [Food]
[User] 1--N [Review] N--1 [Food]
[Category] 1--N [Food]
[User] 1--N [Subscription]
[User] 1--N [GroupOrder]
[User] 1--N [Session]
[User] 1--N [Notification]
```
