const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Use a model name that is valid for the stable v1 API by default.
// You can override this with GEMINI_MODEL in .env if needed.
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

/**
 * Call Gemini to pick the best matching recipe index.
 * @param {string[]} ingredients
 * @param {Array<{title: string, ingredients: string[]}>} recipes
 * @returns {Promise<number | null>} index of best recipe in the array, or null if not resolved
 */
async function getBestRecipeIndex(ingredients, recipes) {
  if (!GEMINI_API_KEY || !recipes.length || !ingredients.length) {
    return null;
  }

  const prompt = `
You are helping a home cook quickly find the *single best* recipe match.

User ingredients: ${ingredients.join(', ')}

Here is a numbered list of recipes:
${recipes
  .map(
    (r, idx) =>
      `${idx + 1}. ${r.title} (ingredients: ${Array.isArray(r.ingredients) ? r.ingredients.join(
        ', '
      ) : ''})`
  )
  .join('\n')}

Rules:
- Respond with ONLY the number of the best-matching recipe (for example: "2").
- Do not include any extra words or explanation.
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      console.error('Gemini API error status:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      '';

    const match = text.match(/(\d+)/);
    if (!match) {
      return null;
    }

    const idx = parseInt(match[1], 10) - 1;
    if (Number.isNaN(idx) || idx < 0 || idx >= recipes.length) {
      return null;
    }

    return idx;
  } catch (err) {
    console.error('Error calling Gemini API:', err.message);
    return null;
  }
}

module.exports = {
  getBestRecipeIndex,
};


