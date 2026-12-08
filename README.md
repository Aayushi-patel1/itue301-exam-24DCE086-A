# SwiftParcel – Courier Booking & Tracking System

## Project Overview

SwiftParcel is a courier booking and parcel tracking web application developed using React, Vite, Express.js, Node.js, and MongoDB. It allows customers to register, log in, book parcels, view their bookings, and cancel eligible parcels. Agents and administrators can manage parcel status.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Express.js | Backend API |
| Node.js | Server runtime |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| NodeCache | API data caching |
| EventEmitter | Asynchronous background processing |

# Task 1: SwiftParcel Courier Booking & Tracking System

## Objectives

- Develop a courier booking and tracking application.
- Implement customer authentication using JWT and bcrypt.
- Create REST APIs using Express.js.
- Store customer, hub, and parcel information in MongoDB.
- Implement role-based access for customers, agents, and administrators.

## Main Features

1. Customer registration and login.
2. Password hashing using bcrypt.
3. JWT-based authentication.
4. Parcel booking with automatic charge calculation.
5. View parcels booked by the logged-in customer.
6. Cancel parcels with booked status.
7. Agent/admin parcel management and status updates.
8. Hub creation and retrieval.
9. Request logging and centralized error handling.
10. NodeCache and EventEmitter integration.

## Parcel Charge Calculation

Standard service:

`Charge = ₹50 + (₹20 × Weight in kg)`

Express service:

`Charge = (₹50 + ₹20 × Weight in kg) × 1.5`

The final amount is rounded to the nearest rupee.

## Database Collections

| Collection | Description |
|---|---|
| Customer | Stores customer details and authentication information |
| Hub | Stores courier hub information |
| Parcel | Stores parcel booking and tracking information |

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register customer |
| POST | `/api/v1/auth/login` | Customer login |
| POST | `/api/v1/hubs` | Create hub |
| GET | `/api/v1/hubs` | Retrieve operational hubs |
| POST | `/api/v1/parcels` | Book parcel |
| GET | `/api/v1/parcels/my` | Retrieve customer's parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Cancel parcel |
| GET | `/api/v1/parcels` | Retrieve all parcels (agent/admin) |
| PATCH | `/api/v1/parcels/:id/status` | Update parcel status (agent) |

## Task 3 – Express REST API, Middleware Pipeline and JWT Authentication

### Required API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer; supplied roles are ignored |
| POST | `/api/v1/auth/login` | Public | Authenticate and receive a one-hour JWT |
| GET | `/api/v1/hubs` | Public | List operational hubs |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle a hub's operational status |
| POST | `/api/v1/parcels` | Customer | Book a parcel |
| GET | `/api/v1/parcels/my` | Customer | List the authenticated customer's parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Owning customer | Cancel an eligible parcel by MongoDB ObjectId |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance a parcel to its next status |

### Middleware pipeline

- `requestLogger.js` logs each completed request's method, path, status, and response time.
- `authGuard.js` verifies Bearer JWTs and attaches the authenticated customer or agent identity.
- `authorize.js` restricts protected endpoints to the allowed roles.
- `validateParcel.js` rejects invalid parcel details before any database operation.
- The final 404 and global error handlers return structured JSON and do not expose stack traces or internal error details.

### Authentication and authorization

Passwords are hashed with bcrypt. Registration always creates a `customer`, regardless of a role field in the request, and authentication responses omit the password hash. Login issues a JWT containing the user's `id` and `role` with an expiration of exactly `1h`. Customer parcel APIs require a customer token; cancellation additionally verifies parcel ownership. Hub toggling and parcel status advancement require an agent token.

### Richardson Maturity Model

The API reaches Level 2 of the Richardson Maturity Model because it uses resource-based URLs, HTTP methods, and meaningful HTTP status codes.<br>
It does not reach Level 3 because it does not implement HATEOAS links.

## Task 4 – MongoDB + Mongoose Schema Design, Validation and Business Rules

- Customer, Hub, and Parcel use Mongoose timestamps. Customer email is stored lowercase, password is excluded from default queries, and role is constrained to customer, agent, or admin.
- Hub pincode validation requires exactly six digits. Parcel validation enforces weight from 0.1 to 30 kg, non-negative server-calculated charges, unique tracking IDs, and the defined service/status enums.
- Parcels have a `{ customerId: 1, createdAt: -1 }` index. The customer parcel query filters by the authenticated customer, sorts newest first, and populates the origin hub's name and city.
- The backend seeds three hubs idempotently at startup, including one non-operational hub. Parcel cancellation is limited to booked parcels; agent status changes must follow the next step in the defined sequence.
- Mongoose validation and cast errors return HTTP 400, duplicate-key errors return HTTP 409, and internal database details are not included in client responses.

## Task 5 – Caching, Event-Driven Asynchronous Processing and Scaling Analysis

### Hub cache performance

`GET /api/v1/hubs` caches operational hubs under `hubs:all` for 60 seconds. Responses indicate `X-Cache: MISS` on database reads and `X-Cache: HIT` on cache reads; hub creation and operational-status changes invalidate the entry.

Measured with six local HTTP requests to the running backend, using `performance.now()` for client-observed response time:

| Cache result | Request times (ms) | Average (ms) |
|---|---:|---:|
| MISS (3 requests) | 6.30, 6.72, 9.59 | 7.54 |
| HIT (3 requests) | 2.92, 5.21, 3.34 | 3.82 |

In this local sample, HIT requests averaged 3.72 ms faster (about 49.3% lower) than MISS requests; timings vary by environment.

### Parcel notification events

After a parcel is saved, the API emits `parcel-booked` with its tracking ID, destination city, and customer email. A shared `ParcelEvents` instance delivers the event to a startup-registered listener, which simulates an SMS with a two-second delay and logs timestamped `[NOTIFY] start` and `[NOTIFY] done` messages without delaying the HTTP 201 response.

### Scaling analysis

- Each NodeCache instance stores entries in its own process memory, so three backend instances do not share cached hub data.
- Invalidating the cache on one instance does not invalidate the other instances; they can serve stale hub results until their entries expire.
- An in-process EventEmitter only reaches listeners in that process; events are neither shared across instances nor persisted for recovery after a crash.
- A scaled deployment should use a shared cache such as Redis with cross-instance invalidation and a durable message broker or queue for notification events.