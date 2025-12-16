const express = require('express');
const Recipe = require('../models/Recipe');
const { getBestRecipeIndex } = require('../services/gemini');

const router = express.Router();

// GET /api/recipes?ingredients=tomato,onion&mealType=Breakfast
router.get('/', async (req, res) => {
  try {
    const { ingredients, mealType } = req.query;

    const query = {};

    let ingredientList = [];
    if (ingredients) {
      ingredientList = ingredients
        .split(',')
        .map((i) => i.trim().toLowerCase())
        .filter(Boolean);

      if (ingredientList.length) {
        query.ingredients = { $all: ingredientList };
      }
    }

    if (mealType && mealType !== 'All') {
      query.mealType = mealType;
    }

    const recipes = await Recipe.find(query).sort({ createdAt: -1 });

    // Optionally let Gemini highlight the best match and put it first
    if (ingredientList.length && recipes.length && process.env.GEMINI_API_KEY) {
      try {
        const index = await getBestRecipeIndex(ingredientList, recipes);
        if (typeof index === 'number' && index >= 0 && index < recipes.length) {
          const best = recipes[index];
          const rest = recipes.filter((_, i) => i !== index);
          const bestWithFlag = best.toObject ? { ...best.toObject(), isAiBest: true } : best;
          const merged = [bestWithFlag, ...rest];
          return res.json(merged);
        }
      } catch (apiErr) {
        console.error('Failed to get AI ranking:', apiErr.message);
        // fall back to plain list below
      }
    }

    res.json(recipes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching recipes' });
  }
});

// GET /api/recipes/:id
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching recipe' });
  }
});

// POST /api/recipes
router.post('/', async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body);
    res.status(201).json(recipe);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Error creating recipe', error: err.message });
  }
});

// PATCH /api/recipes/:id/favorite - toggle favorite
router.patch('/:id/favorite', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    recipe.isFavorite = !recipe.isFavorite;
    await recipe.save();
    res.json(recipe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating favorite status' });
  }
});

// GET /api/recipes/favorites
router.get('/favorites/list', async (_req, res) => {
  try {
    const favorites = await Recipe.find({ isFavorite: true }).sort({ updatedAt: -1 });
    res.json(favorites);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching favorites' });
  }
});

module.exports = router;


