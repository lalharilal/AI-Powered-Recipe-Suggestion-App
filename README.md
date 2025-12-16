## AI-Powered Recipe Suggestion App (MERN)

This web app suggests recipes based on ingredients you have on hand. It is built with the **MERN stack**: MongoDB, Express, React, and Node.js.

### Features
- **Ingredient-based search**: Enter available ingredients and get matching recipes.
- **Recipe details**: View full instructions and an image for each recipe.
- **Favorites**: Save recipes as favorites and access them quickly.
- **Meal type categories**: Filter by Breakfast, Lunch, Dinner, Snack, or Dessert.

### Tech Stack
- **Frontend**: React + Vite (in `client`)
- **Backend**: Node.js + Express + Mongoose (in `server`)
- **Database**: MongoDB

---

### Getting Started

1. **Set up MongoDB**
   - Ensure MongoDB is running locally, or have a MongoDB URI ready.

2. **Configure environment**
   - In the `server` folder, create a `.env` file:

   ```env
   MONGO_URI=mongodb://localhost:27017/recipe_app
   PORT=5000
   ```

3. **Install dependencies**

   From the project root:

   ```bash
   cd server
   npm install

   cd ../client
   npm install
   ```

4. **Run the backend**

   ```bash
   cd server
   npm run dev
   ```

   The API will be available at `http://localhost:5000`.

5. **Run the frontend**

   In a separate terminal:

   ```bash
   cd client
   npm run dev
   ```

   Open the URL shown in the terminal (usually `http://localhost:5173`).

6. **Configure frontend API URL (optional)**
   - By default, the frontend calls `http://localhost:5000`.
   - To override, create `client/.env`:

   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

---

### Notes
- The first time you run the app, you may want to seed some recipes manually using a MongoDB GUI (e.g., Compass) or Postman by hitting `POST /api/recipes`.
- The app is designed for **home cooks, students, and anyone** who wants quick ideas based on what’s already in their kitchen.


