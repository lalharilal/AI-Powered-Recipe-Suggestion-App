import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const MEAL_TYPES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

function App() {
  const [ingredientsInput, setIngredientsInput] = useState('');
  const [selectedMealType, setSelectedMealType] = useState('All');
  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'system';
    return localStorage.getItem('recipe-theme') || 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    const systemPrefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolvedTheme = theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme;
    root.setAttribute('data-theme', resolvedTheme);
    localStorage.setItem('recipe-theme', theme);
  }, [theme]);

  const ingredientsQuery = useMemo(
    () =>
      ingredientsInput
        .split(',')
        .map((i) => i.trim().toLowerCase())
        .filter(Boolean)
        .join(','),
    [ingredientsInput]
  );

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (ingredientsQuery) params.append('ingredients', ingredientsQuery);
      if (selectedMealType && selectedMealType !== 'All') {
        params.append('mealType', selectedMealType);
      }
      const res = await fetch(`${API_BASE_URL}/api/recipes?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch recipes');
      const data = await res.json();
      setRecipes(data);
    } catch (err) {
      setError(err.message || 'Something went wrong fetching recipes');
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/recipes/favorites/list`);
      if (!res.ok) throw new Error('Failed to fetch favorites');
      const data = await res.json();
      setFavorites(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecipes();
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (recipeId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/recipes/${recipeId}/favorite`, {
        method: 'PATCH',
      });
      if (!res.ok) throw new Error('Failed to update favorite');
      const updated = await res.json();

      setRecipes((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setFavorites((prev) => {
        const exists = prev.find((r) => r._id === updated._id);
        if (updated.isFavorite) {
          return exists ? prev.map((r) => (r._id === updated._id ? updated : r)) : [updated, ...prev];
        }
        return prev.filter((r) => r._id !== updated._id);
      });
      setSelectedRecipe((prev) => (prev && prev._id === updated._id ? updated : prev));
    } catch (err) {
      setError(err.message || 'Could not update favorite');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchRecipes();
  };

  const themeLabel =
    theme === 'system'
      ? 'System'
      : theme === 'light'
      ? 'Light'
      : 'Dark';

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Recipe Suggestions</h1>
          <p>Type the ingredients you have and we’ll suggest simple, cookable recipes.</p>
        </div>
        <div className="header-actions">
          <div className="theme-toggle">
            <label htmlFor="theme-select">Theme</label>
            <select
              id="theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>
      </header>

      <main className="app-main">
        <section className="search-panel">
          <form onSubmit={handleSubmit} className="search-form">
            <label className="field">
              <span>Available ingredients</span>
              <input
                type="text"
                placeholder="e.g. tomato, onion, egg, cheese"
                value={ingredientsInput}
                onChange={(e) => setIngredientsInput(e.target.value)}
              />
              <small>Separate ingredients with commas. We’ll match recipes that use them.</small>
            </label>

            <label className="field">
              <span>Meal type</span>
              <select
                value={selectedMealType}
                onChange={(e) => setSelectedMealType(e.target.value)}
              >
                {MEAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Searching…' : 'Find Recipes'}
            </button>
          </form>

          {error && <div className="error-banner">{error}</div>}
        </section>

        <section className="content-layout">
          <div className="recipes-column">
            <h2>
              Recipe suggestions
              <span className="count-badge">{recipes.length}</span>
            </h2>
            {recipes.length === 0 && !loading && (
              <p className="muted">No recipes yet. Try adding a few common ingredients.</p>
            )}
            <div className="recipes-grid">
              {recipes.map((recipe) => (
                <article
                  key={recipe._id}
                  className={`recipe-card ${
                    selectedRecipe && selectedRecipe._id === recipe._id ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  {recipe.imageUrl && (
                    <img src={recipe.imageUrl} alt={recipe.title} className="recipe-image" />
                  )}
                  <div className="recipe-body">
                    <h3>{recipe.title}</h3>
                    <div className="recipe-meta">
                      <span className="pill">{recipe.mealType}</span>
                      {recipe.isAiBest && (
                        <span className="pill pill-ai">AI best match</span>
                      )}
                      {recipe.isFavorite && <span className="pill pill-favorite">★ Favorite</span>}
                    </div>
                    <p className="ingredients-preview">
                      {recipe.ingredients?.slice(0, 4).join(', ')}
                      {recipe.ingredients && recipe.ingredients.length > 4 && '…'}
                    </p>
                    <button
                      type="button"
                      className={`secondary-btn favorite-btn ${
                        recipe.isFavorite ? 'favorite-active' : ''
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(recipe._id);
                      }}
                    >
                      {recipe.isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="side-column">
            <div className="details-card">
              <h2>Recipe details</h2>
              {!selectedRecipe && (
                <p className="muted">Select a recipe from the list to view full instructions.</p>
              )}
              {selectedRecipe && (
                <>
                  <h3>{selectedRecipe.title}</h3>
                  <div className="recipe-meta">
                    <span className="pill">{selectedRecipe.mealType}</span>
                    {selectedRecipe.isAiBest && (
                      <span className="pill pill-ai">AI best match</span>
                    )}
                    {selectedRecipe.isFavorite && (
                      <span className="pill pill-favorite">★ Favorite</span>
                    )}
                  </div>
                  {selectedRecipe.imageUrl && (
                    <img
                      src={selectedRecipe.imageUrl}
                      alt={selectedRecipe.title}
                      className="details-image"
                    />
                  )}
                  <h4>Ingredients</h4>
                  <ul className="ingredient-list">
                    {selectedRecipe.ingredients?.map((ing) => (
                      <li key={ing}>{ing}</li>
                    ))}
                  </ul>
                  <h4>Instructions</h4>
                  <p className="instructions">{selectedRecipe.instructions}</p>
                  <button
                    type="button"
                    className={`secondary-btn favorite-btn ${
                      selectedRecipe.isFavorite ? 'favorite-active' : ''
                    }`}
                    onClick={() => handleToggleFavorite(selectedRecipe._id)}
                  >
                    {selectedRecipe.isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                  </button>
                </>
              )}
            </div>

            <div className="favorites-card">
              <h2>Favorites</h2>
              {favorites.length === 0 && (
                <p className="muted">Your saved recipes will appear here.</p>
              )}
              <ul className="favorites-list">
                {favorites.map((fav) => (
                  <li
                    key={fav._id}
                    onClick={() => setSelectedRecipe(fav)}
                    className={
                      selectedRecipe && selectedRecipe._id === fav._id
                        ? 'favorite-row selected'
                        : 'favorite-row'
                    }
                  >
                    <span>{fav.title}</span>
                    <span className="pill tiny-pill">{fav.mealType}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default App;
