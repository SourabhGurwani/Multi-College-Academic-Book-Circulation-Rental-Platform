# EduRent

EduRent is a multi-college academic book rental platform built with Express, MongoDB, EJS, and Multer. Students can browse books available in their college, list their own books, request rentals, and manage rental approvals and returns.

## Features

- College-scoped book browsing and filtering
- User signup, login, and logout with session-based auth
- Add books with image uploads
- View book details and delete your own listings
- Request books for rent
- Approve, reject, mark rented, and mark returned rental requests
- Dashboard with activity stats and recent books

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- EJS templates
- express-session with connect-mongo
- Multer for image uploads
- method-override for form-based PUT/DELETE actions

## Prerequisites

- Node.js installed
- MongoDB instance available locally or through MongoDB Atlas

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root with these values:

   ```env
   MONGO_URI=your-mongodb-connection-string
   SESSION_SECRET=your-session-secret
   PORT=3000
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

   Or run production mode:

   ```bash
   npm start
   ```

## Environment Variables

- `MONGO_URI`: MongoDB connection string used by Mongoose and the session store
- `SESSION_SECRET`: Secret used to sign the session cookie
- `PORT`: Optional port number, defaults to `3000`

## Available Scripts

- `npm start` - run the app with Node
- `npm run dev` - run the app with Nodemon

## Main Routes

- `/auth/login` and `/auth/signup` - authentication pages
- `/dashboard` - logged-in user dashboard
- `/books` - book listing and book details
- `/books/add` - add a new book listing
- `/books/my` - view your own books
- `/rentals/my` - view your rental requests

## Project Structure

- `app.js` - Express app setup and route wiring
- `config/` - database connection
- `controllers/` - request handlers
- `middleware/` - authentication and college filtering
- `models/` - Mongoose models
- `routes/` - Express routes
- `views/` - EJS templates
- `public/` - static assets, styles, scripts, and uploaded images
- `data/colleges.json` - college list used by the app

## Notes

- Uploaded book images are stored in `public/uploads/`.
- The app uses session-based auth, so MongoDB must be available before the server starts.
- The home route redirects logged-in users to `/dashboard` and guests to `/auth/login`.
