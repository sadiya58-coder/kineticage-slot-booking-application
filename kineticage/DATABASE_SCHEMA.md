# KineticAge — Database Schema Documentation

Database: **MongoDB** (accessed via Mongoose ODM)
Database name (default): `kineticage`

This document describes the five collections used by the application, their
fields, relationships, and the indexes that enforce data integrity
(including duplicate-booking and double-booking prevention).

---

## Entity Relationship Overview

```
User (1) ────< Booking >──── (1) Service
                  │
                  │ (1:1)
                  ▼
                Payment

Service (1) ────< Slot
Slot (1) ────< Booking  (a slot can have up to `capacity` bookings)
```

---

## 1. `users` collection

| Field       | Type      | Notes                                              |
|-------------|-----------|-----------------------------------------------------|
| `_id`       | ObjectId  | Primary key                                         |
| `name`      | String    | Required                                             |
| `email`     | String    | Required, unique, lowercase                          |
| `password`  | String    | Required, bcrypt-hashed, `select: false` by default  |
| `phone`     | String    | Required                                             |
| `age`       | Number    | Optional, 0–130                                      |
| `address`   | String    | Optional                                             |
| `role`      | String    | `user` \| `admin`, default `user`                    |
| `isActive`  | Boolean   | Default `true`                                       |
| `createdAt` | Date      | Auto (timestamps)                                    |
| `updatedAt` | Date      | Auto (timestamps)                                    |

**Indexes:** `email` (unique)

---

## 2. `services` collection

| Field              | Type     | Notes                                            |
|--------------------|----------|---------------------------------------------------|
| `_id`              | ObjectId | Primary key                                       |
| `name`             | String   | Required, unique (e.g. "Senior Yoga")             |
| `slug`             | String   | Required, unique, lowercase (e.g. "senior-yoga")  |
| `description`      | String   | Required, long description                        |
| `shortDescription` | String   | Optional, ≤160 chars, used on cards                |
| `category`         | String   | `Fitness` \| `Therapy` \| `Consultation` \| `Training` |
| `duration`         | Number   | Minutes                                            |
| `price`            | Number   | Session price (USD)                                |
| `icon`             | String   | Icon key used by the frontend                      |
| `image`            | String   | Optional image URL                                 |
| `capacityPerSlot`  | Number   | Max simultaneous bookings per slot (default 1)     |
| `isActive`         | Boolean  | Soft-delete flag                                   |

**Indexes:** `name` (unique), `slug` (unique)

---

## 3. `slots` collection

Represents a single bookable time window for a specific service on a
specific date.

| Field         | Type     | Notes                                              |
|---------------|----------|------------------------------------------------------|
| `_id`         | ObjectId | Primary key                                          |
| `service`     | ObjectId | Ref → `services._id`                                 |
| `date`        | Date     | Stored at 00:00:00 (start of day)                    |
| `startTime`   | String   | `"HH:mm"` 24-hour format                             |
| `endTime`     | String   | `"HH:mm"` 24-hour format                             |
| `capacity`    | Number   | Max bookings allowed for this slot                   |
| `bookedCount` | Number   | Current number of confirmed bookings                 |
| `isActive`    | Boolean  | Can be disabled without deleting                     |

**Indexes:**
- `{ service: 1, date: 1, startTime: 1 }` — **unique**, prevents duplicate slot creation.
- `{ service: 1 }`, `{ date: 1 }` — query performance.

**Availability rule:** the API only exposes slots whose `date` falls within
the next `SLOT_LOOKAHEAD_DAYS` (default **3**) days from "today".

---

## 4. `bookings` collection

| Field                 | Type     | Notes                                                        |
|-----------------------|----------|----------------------------------------------------------------|
| `_id`                 | ObjectId | Primary key                                                    |
| `user`                | ObjectId | Ref → `users._id`                                              |
| `service`             | ObjectId | Ref → `services._id`                                           |
| `slot`                | ObjectId | Ref → `slots._id`                                              |
| `date`                | Date     | Copied from the slot at booking time                           |
| `startTime`           | String   | Copied from the slot at booking time                           |
| `endTime`             | String   | Copied from the slot at booking time                           |
| `status`              | String   | `confirmed` \| `cancelled` \| `completed` \| `no-show`          |
| `paymentMethod`       | String   | `prepaid` \| `cod`                                              |
| `paymentStatus`       | String   | `pending` \| `paid` \| `failed` \| `refunded`                   |
| `amount`              | Number   | Snapshot of the service price at booking time                  |
| `payment`             | ObjectId | Ref → `payments._id`                                            |
| `notes`               | String   | Optional notes from the user                                    |
| `cancelledAt`         | Date     | Set when cancelled                                               |
| `cancellationReason`  | String   | Optional                                                         |
| `createdAt/updatedAt` | Date     | Auto (timestamps)                                                |

**Indexes:**
- `{ user: 1, slot: 1 }` — **unique, partial** (only applies to
  `confirmed`/`completed`/`no-show` statuses). This is the primary
  mechanism that **prevents a user from double-booking the same slot**.
- `{ user: 1 }`, `{ slot: 1 }`, `{ status: 1 }` — query performance.

---

## 5. `payments` collection

| Field           | Type     | Notes                                                |
|-----------------|----------|---------------------------------------------------------|
| `_id`           | ObjectId | Primary key                                              |
| `booking`       | ObjectId | Ref → `bookings._id`                                     |
| `user`          | ObjectId | Ref → `users._id`                                        |
| `amount`        | Number   | Amount charged/due                                        |
| `method`        | String   | `prepaid` \| `cod`                                        |
| `status`        | String   | `pending` \| `paid` \| `failed` \| `refunded`              |
| `transactionId` | String   | Unique, sparse (only set for prepaid payments)             |
| `paidAt`        | Date     | Set when payment is completed                              |

**Indexes:** `booking`, `user`, `transactionId` (unique, sparse)

---

## Transactional Integrity (ACID)

Creating a booking touches **three** collections at once:

1. `slots.bookedCount` is atomically incremented (only if `bookedCount < capacity`).
2. A new `bookings` document is created.
3. A new `payments` document is created, and the booking is linked to it.

All three operations run inside a **MongoDB multi-document transaction**
(`mongoose.startSession()` + `session.withTransaction()`), so if any step
fails, the entire operation is **rolled back** — no partial bookings, no
orphaned payments, and no incorrectly incremented slot counts.

Cancelling a booking is handled the same way: the booking status is
updated, the slot's `bookedCount` is decremented, and the payment status is
updated to `refunded`/`failed`, all inside a single transaction.

**Note:** MongoDB transactions require the database to be running as a
**replica set** (even a single-node replica set works locally). See the
README for setup instructions.
