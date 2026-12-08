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
| PATCH | `/api/v1/parcels/:trackingId/cancel` | Cancel parcel |
| GET | `/api/v1/parcels` | Retrieve all parcels (agent/admin) |
| PATCH | `/api/v1/parcels/:trackingId/status` | Update