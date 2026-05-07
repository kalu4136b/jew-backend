# Jewelry Shop Backend

TypeScript + Express + MongoDB backend for the `FE` Next.js storefront.

## Features

- JWT authentication with `httpOnly` cookie support
- MongoDB models for users, categories, products, carts, orders, newsletter, contact, and appointments
- Public catalog APIs for categories and products
- Protected cart and order APIs
- Admin-ready CRUD for categories/products plus admin management endpoints
- Seed script for starter jewelry categories and products

## Project Structure

```text
src/
  config/
  constants/
  controllers/
  middlewares/
  models/
  routes/
  seeds/
  services/
  types/
  utils/
  validators/
```

## Setup

1. Copy `.env.example` to `.env` if you want to customize the defaults
2. Install dependencies with `npm install`
3. Start MongoDB locally or point `MONGODB_URI` to your Atlas/remote cluster
4. Run the API with `npm run dev`
5. Run `npm run seed` to create starter collections and sample data

## MongoDB configuration

The backend now uses two Mongo settings:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=jewelry-shop
```

MongoDB creates the `jewelry-shop` database automatically the first time the app writes data to it. The easiest way to create it for this project is to run:

```bash
npm run seed
```

If you use MongoDB Atlas, keep the same `MONGODB_DB_NAME` and replace only `MONGODB_URI` with your cluster connection string.

## Scripts

- `npm run dev` starts the development server
- `npm run build` compiles TypeScript to `dist/`
- `npm run start` runs the built server
- `npm run seed` seeds sample categories and products

## Main API Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/categories`
- `GET /api/products`
- `GET /api/products/featured`
- `POST /api/newsletter`
- `POST /api/contact`
- `POST /api/appointments`
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:productId`
- `DELETE /api/cart/items/:productId`
- `POST /api/orders`

## Frontend Integration

Set this in the Next.js app:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

The existing newsletter call in the frontend can use `POST /api/newsletter` immediately, and the cart/product flows can be migrated next.
