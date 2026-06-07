# AI Diet Planner Project Architecture

## Modules

1. User Registration and Login Module  
   The current version uses a browser-based profile with name and email. It stores profile details in `localStorage`, which can later be replaced with a backend authentication system.

2. User Profile and Data Input Module  
   Collects age, gender, height, weight, activity level, goal, health focus, diet type, and avoided foods.

3. Nutritional Database Module  
   The food database is defined in `app.js` as structured meal data grouped by diet type and meal slot.

4. AI and Recommendation Engine Module  
   The recommendation engine calculates calorie and macro targets using BMR, activity level, and goal. It filters meals using diet preference, avoided foods, and user feedback.

5. Meal Plan Generation Module  
   Generates a seven-day plan with breakfast, lunch, snack, and dinner for each day.

6. Progress Tracking Module  
   Stores weight and adherence logs locally and displays recent progress in a chart.

7. Feedback and Adjustment Module  
   Users can like or skip meals. Skipped meals are removed from future generated plans when alternatives are available.

8. Security and Data Storage Module  
   The prototype stores data locally in the browser. A production version should use HTTPS, password hashing, authenticated sessions, and a database such as PostgreSQL.

## Data Flow

```mermaid
flowchart LR
  A["User enters profile and goals"] --> B["Profile validation"]
  B --> C["Calorie and macro calculation"]
  C --> D["Meal filtering by diet, avoided foods, and feedback"]
  D --> E["Weekly meal plan"]
  E --> F["Grocery list and progress dashboard"]
  F --> G["Feedback and progress log"]
  G --> D
```

## Technology Stack

- HTML for structure
- CSS for responsive user interface
- JavaScript for recommendation logic, state handling, and browser storage
- Browser `localStorage` for prototype persistence

## Future Enhancements

- Backend authentication with Django or Flask
- PostgreSQL database for users, food items, and progress logs
- LLM API integration for natural language meal explanations
- Disease-specific plans for diabetes, hypertension, and allergies
- Wearable device integration for activity-based calorie adjustment
