# AI Diet Planner

A browser-based implementation of the AI Diet Planner described in the supplied synopsis.

## What It Includes

- Saved user profile inputs for name, email, age, gender, height, weight, activity, goal, diet preference, health focus, and avoided foods.
- Calorie and macro target calculation using BMR and activity level.
- Daily meal calories are balanced to match the displayed calorie target.
- Auto-updating weekly meal generation for vegetarian, non-vegetarian, and vegan diets.
- Goal, activity level, health focus, and body details affect meal ranking, portions, and nutrition notes.
- Seven-day overview for quickly switching between daily meal plans.
- Food exclusion filtering, BMI status, progress slider, progress history, and grocery list.
- Grocery list can switch between full-week ingredients and the currently selected day.
- Basic validation for age, height, weight, and email.
- Meal feedback controls that let users like or skip suggestions.
- Local browser storage for profile, feedback, and progress logs.
- Five selectable themes: Garden, Ocean, Berry, Sunrise, and Graphite.
- Print and refresh actions for quickly changing the generated meal plan.

## Project Notes

See `PROJECT_ARCHITECTURE.md` for the module breakdown, data flow, and future enhancement plan aligned with the synopsis.

## Run

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then visit:

```text
http://localhost:4173/index.html
```
