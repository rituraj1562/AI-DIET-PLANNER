const foodBank = {
  vegetarian: {
    breakfast: [
      meal("Oats with banana, chia, and curd", 390, ["oats", "banana", "chia", "curd"]),
      meal("Paneer besan chilla with mint chutney", 430, ["paneer", "besan", "mint"]),
      meal("Poha with peanuts and sprouts", 410, ["poha", "peanut", "sprouts"])
    ],
    lunch: [
      meal("Dal, brown rice, cucumber salad, and curd", 620, ["dal", "brown rice", "cucumber", "curd"]),
      meal("Paneer quinoa bowl with mixed vegetables", 650, ["paneer", "quinoa", "vegetables"]),
      meal("Rajma with millet roti and salad", 640, ["rajma", "millet flour", "salad"])
    ],
    snack: [
      meal("Fruit bowl with roasted chana", 240, ["seasonal fruit", "roasted chana"]),
      meal("Greek yogurt with seeds", 260, ["greek yogurt", "mixed seeds"]),
      meal("Sprout chaat with lemon", 230, ["sprouts", "lemon", "onion"])
    ],
    dinner: [
      meal("Tofu vegetable stir fry with millet", 530, ["tofu", "vegetables", "millet"]),
      meal("Palak paneer with two phulkas", 560, ["spinach", "paneer", "wheat flour"]),
      meal("Moong dal khichdi with salad", 510, ["moong dal", "rice", "salad"])
    ]
  },
  nonveg: {
    breakfast: [
      meal("Egg bhurji with whole wheat toast", 420, ["egg", "wheat bread", "tomato"]),
      meal("Oats with milk, apple, and almonds", 400, ["oats", "milk", "apple", "almonds"]),
      meal("Chicken sandwich with cucumber", 450, ["chicken", "wheat bread", "cucumber"])
    ],
    lunch: [
      meal("Grilled chicken, brown rice, and salad", 680, ["chicken", "brown rice", "salad"]),
      meal("Fish curry with rice and sauteed greens", 660, ["fish", "rice", "greens"]),
      meal("Egg curry with millet roti", 620, ["egg", "millet flour", "tomato"])
    ],
    snack: [
      meal("Boiled eggs with fruit", 260, ["egg", "seasonal fruit"]),
      meal("Curd smoothie with flaxseed", 250, ["curd", "flaxseed", "banana"]),
      meal("Chicken soup with vegetables", 280, ["chicken", "vegetables"])
    ],
    dinner: [
      meal("Fish tikka with quinoa salad", 560, ["fish", "quinoa", "salad"]),
      meal("Chicken stew with vegetables", 590, ["chicken", "vegetables", "potato"]),
      meal("Omelette with dal soup and salad", 520, ["egg", "dal", "salad"])
    ]
  },
  vegan: {
    breakfast: [
      meal("Oats with soy milk, banana, and seeds", 400, ["oats", "soy milk", "banana", "seeds"]),
      meal("Besan chilla with avocado chutney", 420, ["besan", "avocado", "mint"]),
      meal("Tofu scramble with toast", 430, ["tofu", "wheat bread", "tomato"])
    ],
    lunch: [
      meal("Chickpea quinoa bowl with vegetables", 650, ["chickpea", "quinoa", "vegetables"]),
      meal("Dal with brown rice and salad", 610, ["dal", "brown rice", "salad"]),
      meal("Soy chunk curry with millet roti", 640, ["soy chunks", "millet flour", "tomato"])
    ],
    snack: [
      meal("Roasted makhana and fruit", 240, ["makhana", "seasonal fruit"]),
      meal("Peanut butter apple slices", 280, ["peanut butter", "apple"]),
      meal("Sprout salad with lemon", 230, ["sprouts", "lemon", "cucumber"])
    ],
    dinner: [
      meal("Tofu tikka with vegetable soup", 540, ["tofu", "vegetables"]),
      meal("Moong dal khichdi with salad", 500, ["moong dal", "rice", "salad"]),
      meal("Lentil pasta with tomato sauce", 560, ["lentil pasta", "tomato", "greens"])
    ]
  }
};

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const storageKey = "aiDietPlannerState";
const slotShares = {
  breakfast: 0.24,
  lunch: 0.34,
  snack: 0.13,
  dinner: 0.29
};

let currentPlan = [];
let shuffleOffset = 0;
let appState = {
  theme: "garden",
  progress: [],
  feedback: {}
};

const form = document.querySelector("#profileForm");
const daySelect = document.querySelector("#daySelect");
const adherence = document.querySelector("#adherence");
const themeSelect = document.querySelector("#themeSelect");
const groceryScope = document.querySelector("#groceryScope");
const formMessage = document.querySelector("#formMessage");
let autoGenerateTimer;

function meal(name, calories, items) {
  return { name, calories, items };
}

function numberValue(id) {
  return Number(document.querySelector(`#${id}`).value);
}

function getProfile() {
  return {
    name: document.querySelector("#name").value.trim() || "Guest user",
    email: document.querySelector("#email").value.trim(),
    age: numberValue("age"),
    height: numberValue("height"),
    weight: numberValue("weight"),
    gender: document.querySelector("#gender").value,
    goal: document.querySelector("input[name='goal']:checked").value,
    activity: Number(document.querySelector("#activity").value),
    diet: document.querySelector("#diet").value,
    avoid: document.querySelector("#avoid").value
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
    conditions: [...document.querySelectorAll("input[name='condition']:checked")].map((item) => item.value)
  };
}

function validateProfile(profile) {
  const problems = [];
  if (profile.age < 13 || profile.age > 90) problems.push("Age must be 13-90.");
  if (profile.height < 120 || profile.height > 230) problems.push("Height must be 120-230 cm.");
  if (profile.weight < 35 || profile.weight > 180) problems.push("Weight must be 35-180 kg.");
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) problems.push("Enter a valid email.");
  return problems;
}

function calculateTargets(profile) {
  const base = profile.gender === "male"
    ? 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5
    : 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161;

  const goalAdjustment = { loss: -450, maintain: 0, gain: 320 }[profile.goal];
  const calories = Math.max(1200, Math.round((base * profile.activity + goalAdjustment) / 10) * 10);
  const proteinMultiplier = profile.conditions.includes("highProtein") || profile.goal === "gain" ? 1.8 : 1.4;
  const protein = Math.round(profile.weight * proteinMultiplier);
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4);

  return { calories, protein, carbs, fat };
}

function createPlan(profile, targets) {
  const meals = foodBank[profile.diet];
  return dayNames.map((day, dayIndex) => {
    const dailyTarget = targets.calories;
    const chosen = ["breakfast", "lunch", "snack", "dinner"].map((slot, slotIndex) => {
      const options = meals[slot].filter((option) => {
        return !isBlockedMeal(option, profile) && appState.feedback[option.name] !== "skip";
      });
      const safeFallback = buildSafeMeal(slot, profile);
      const source = options.length ? options : [safeFallback];
      const ranked = source.slice().sort((first, second) => {
        return scoreMeal(second, profile, targets, slot) - scoreMeal(first, profile, targets, slot);
      });
      const seed = profileSeed(profile) + dayIndex + slotIndex + shuffleOffset;
      return tuneMeal(ranked[seed % ranked.length], profile, targets, slot, dailyTarget);
    });

    return { day, dailyTarget, meals: chosen };
  });
}

function isBlockedMeal(option, profile) {
  const mealText = [option.name, ...option.items].join(" ").toLowerCase();
  return profile.avoid.some((blocked) => mealText.includes(blocked));
}

function buildSafeMeal(slot, profile) {
  const baseMeals = {
    breakfast: meal("Custom safe breakfast bowl", 360, ["safe grain", "seasonal fruit", "seeds"]),
    lunch: meal("Custom safe lunch plate", 560, ["safe protein", "mixed vegetables", "salad"]),
    snack: meal("Custom safe snack bowl", 230, ["seasonal fruit", "seeds"]),
    dinner: meal("Custom safe dinner plate", 500, ["safe protein", "mixed vegetables", "salad"])
  };

  const safeItems = baseMeals[slot].items.filter((item) => {
    return !profile.avoid.some((blocked) => item.toLowerCase().includes(blocked));
  });

  return {
    ...baseMeals[slot],
    items: safeItems.length ? safeItems : ["custom safe item"]
  };
}

function scoreMeal(option, profile, targets, slot) {
  const targetForSlot = targets.calories * slotShares[slot];
  const items = option.items.join(" ").toLowerCase();
  let score = 120 - Math.abs(option.calories - targetForSlot) / 5;

  if (profile.goal === "loss") {
    score += option.calories <= targetForSlot ? 28 : -18;
    score += containsAny(items, ["sprouts", "salad", "fruit", "vegetables", "oats", "soup"]) ? 18 : 0;
  }

  if (profile.goal === "gain") {
    score += containsAny(items, proteinFoods()) ? 34 : 0;
    score += option.calories >= targetForSlot * 0.85 ? 16 : -10;
  }

  if (profile.goal === "maintain") {
    score += Math.abs(option.calories - targetForSlot) < 90 ? 24 : 0;
  }

  if (profile.conditions.includes("diabetes")) {
    score += containsAny(items, ["oats", "dal", "salad", "sprouts", "vegetables", "quinoa"]) ? 18 : 0;
    score -= containsAny(items, ["rice", "banana", "poha"]) ? 16 : 0;
  }

  if (profile.conditions.includes("hypertension")) {
    score += containsAny(items, ["fruit", "salad", "vegetables", "greens", "cucumber"]) ? 14 : 0;
  }

  if (profile.conditions.includes("highProtein")) {
    score += containsAny(items, proteinFoods()) ? 22 : 0;
  }

  score += Math.min(Number(profile.activity), 2) * 8;
  return score;
}

function tuneMeal(option, profile, targets, slot, dailyTarget) {
  const goalNote = {
    loss: "lean portion",
    maintain: "balanced portion",
    gain: "higher-energy portion"
  }[profile.goal];

  const activityNote = profile.activity >= 1.55 ? "active-day fuel" : profile.activity <= 1.2 ? "lighter activity" : "daily routine";
  const conditionNote = profile.conditions.includes("diabetes")
    ? "lower sugar focus"
    : profile.conditions.includes("hypertension")
      ? "lower sodium focus"
      : profile.conditions.includes("highProtein")
        ? "protein focus"
        : "balanced nutrition";

  return {
    ...option,
    calories: calorieForSlot(dailyTarget, slot),
    note: `${goalNote} · ${activityNote} · ${conditionNote}`
  };
}

function calorieForSlot(dailyTarget, slot) {
  if (slot === "dinner") {
    return dailyTarget
      - calorieForSlot(dailyTarget, "breakfast")
      - calorieForSlot(dailyTarget, "lunch")
      - calorieForSlot(dailyTarget, "snack");
  }

  return Math.round((dailyTarget * slotShares[slot]) / 10) * 10;
}

function profileSeed(profile) {
  const text = [
    profile.goal,
    profile.diet,
    profile.gender,
    profile.activity,
    profile.age,
    profile.height,
    profile.weight,
    profile.conditions.join("-"),
    profile.avoid.join("-")
  ].join("|");

  return [...text].reduce((total, character) => total + character.charCodeAt(0), 0);
}

function containsAny(text, words) {
  return words.some((word) => text.includes(word));
}

function proteinFoods() {
  return ["paneer", "chicken", "egg", "fish", "tofu", "soy", "dal", "chickpea", "rajma", "curd", "greek", "sprouts"];
}

function renderTargets(targets, profile) {
  document.querySelector("#accountName").textContent = profile.name;
  document.querySelector("#currentWeight").value = profile.weight;
  document.querySelector("#calories").textContent = targets.calories.toLocaleString("en-IN");
  document.querySelector("#protein").textContent = `${targets.protein}g`;
  document.querySelector("#carbs").textContent = `${targets.carbs}g`;
  document.querySelector("#fat").textContent = `${targets.fat}g`;

  const goalLabel = { loss: "weight loss", maintain: "maintenance", gain: "muscle gain" }[profile.goal];
  document.querySelector("#planTitle").textContent = `Balanced ${goalLabel} plan`;

  const bmi = profile.weight / Math.pow(profile.height / 100, 2);
  const bmiLabel = bmi < 18.5 ? "Low BMI" : bmi < 25 ? "Healthy BMI" : bmi < 30 ? "High BMI" : "Obesity risk";
  document.querySelector("#bmiBadge").textContent = `${bmiLabel} ${bmi.toFixed(1)}`;

  const conditionText = profile.conditions.length
    ? ` Health focus: ${profile.conditions.map(readableCondition).join(", ")}.`
    : "";
  document.querySelector("#recommendationNote").textContent =
    `Targeting ${targets.calories.toLocaleString("en-IN")} kcal with ${targets.protein}g protein for ${goalLabel}.${conditionText}`;
}

function renderMeals() {
  const selected = currentPlan[Number(daySelect.value)];
  const labels = ["Breakfast", "Lunch", "Snack", "Dinner"];
  const icons = ["B", "L", "S", "D"];
  const list = document.querySelector("#mealList");
  const mealTotal = selected.meals.reduce((total, mealItem) => total + mealItem.calories, 0);

  document.querySelector("#dayTotal").textContent =
    `Daily meal total: ${mealTotal.toLocaleString("en-IN")} kcal`;

  list.innerHTML = selected.meals.map((mealItem, index) => `
    <article class="meal-card" data-meal="${mealItem.name}">
      <div class="meal-icon" aria-hidden="true">${icons[index]}</div>
      <div>
        <h4>${labels[index]}</h4>
        <p>${mealItem.name}</p>
        <span class="meal-note">${mealItem.note}</span>
      </div>
      <div class="meal-actions">
        <div class="meal-kcal">${mealItem.calories} kcal</div>
        <div class="feedback-buttons" aria-label="Meal feedback">
          <button class="${appState.feedback[mealItem.name] === "like" ? "active" : ""}" type="button" data-feedback="like" title="Like meal">Like</button>
          <button class="${appState.feedback[mealItem.name] === "skip" ? "active" : ""}" type="button" data-feedback="skip" title="Skip meal">Skip</button>
        </div>
      </div>
    </article>
  `).join("");

  renderWeekStrip();
}

function renderWeekStrip() {
  document.querySelector("#weekStrip").innerHTML = currentPlan.map((day, index) => {
    const total = day.meals.reduce((sum, mealItem) => sum + mealItem.calories, 0);
    const isActive = Number(daySelect.value) === index;
    return `
      <button class="${isActive ? "active" : ""}" type="button" data-day="${index}">
        <span>${day.day.slice(0, 3)}</span>
        <strong>${total.toLocaleString("en-IN")} kcal</strong>
      </button>
    `;
  }).join("");
}

function renderGroceries() {
  const counts = new Map();
  const scope = groceryScope.value;
  const selectedDay = currentPlan[Number(daySelect.value)];
  const groceryMeals = scope === "day" ? selectedDay.meals : currentPlan.flatMap((day) => day.meals);

  groceryMeals.forEach((mealItem) => {
    mealItem.items.forEach((item) => counts.set(item, (counts.get(item) || 0) + 1));
  });

  const groceries = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  const totalItems = groceries.reduce((total, [, count]) => total + count, 0);
  document.querySelector("#groceryTitle").textContent = scope === "day" ? `${selectedDay.day} grocery list` : "Weekly grocery list";
  document.querySelector("#grocerySummary").textContent = scope === "day"
    ? `${groceries.length} ingredients · ${totalItems} uses for ${selectedDay.day}`
    : `${groceries.length} ingredients · ${totalItems} meal uses this week`;

  document.querySelector("#groceryList").innerHTML = groceries.length
    ? groceries.map(([name, count]) => `
      <li>${capitalize(name)} <span>${count} ${count === 1 ? "use" : "uses"}</span></li>
    `).join("")
    : `<li>No grocery items found <span>0 uses</span></li>`;
}

function renderChart() {
  const value = Number(adherence.value);
  document.querySelector("#adherenceText").textContent = `${value}%`;
  const chart = document.querySelector("#miniChart");
  const saved = appState.progress.slice(-6).map((entry) => entry.adherence);
  const heights = [...saved, value].slice(-7);
  while (heights.length < 7) {
    heights.unshift(62 + heights.length * 5);
  }
  chart.innerHTML = heights.map((height) => `<div class="bar" style="height:${height}%"></div>`).join("");
  renderHistory();
}

function renderHistory() {
  const list = document.querySelector("#historyList");
  const recent = appState.progress.slice(-4).reverse();
  list.innerHTML = recent.map((entry) => `
    <li>
      <span>${entry.date}</span>
      <strong>${entry.weight} kg · ${entry.adherence}%</strong>
    </li>
  `).join("");
}

function capitalize(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function readableCondition(value) {
  return {
    diabetes: "low sugar",
    hypertension: "low sodium",
    highProtein: "high protein"
  }[value] || value;
}

function saveState(profile) {
  appState.profile = profile;
  appState.theme = themeSelect.value;
  localStorage.setItem(storageKey, JSON.stringify(appState));
}

function loadState() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return;
  }

  try {
    appState = { ...appState, ...JSON.parse(stored) };
  } catch {
    appState = { theme: "garden", progress: [], feedback: {} };
    return;
  }

  applyTheme(appState.theme || "garden");
  if (appState.profile) {
    applyProfile(appState.profile);
  }
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeSelect.value = theme;
  appState.theme = theme;
}

function applyProfile(profile) {
  document.querySelector("#name").value = profile.name || "Student User";
  document.querySelector("#email").value = profile.email || "student@example.com";
  document.querySelector("#age").value = profile.age || 22;
  document.querySelector("#height").value = profile.height || 172;
  document.querySelector("#weight").value = profile.weight || 72;
  document.querySelector("#gender").value = profile.gender || "male";
  document.querySelector("#activity").value = profile.activity || "1.375";
  document.querySelector("#diet").value = profile.diet || "vegetarian";
  document.querySelector("#avoid").value = (profile.avoid || []).join(", ");
  document.querySelector(`#goal${capitalize(profile.goal || "loss")}`).checked = true;
  document.querySelectorAll("input[name='condition']").forEach((input) => {
    input.checked = (profile.conditions || []).includes(input.value);
  });
}

function generate() {
  const profile = getProfile();
  const problems = validateProfile(profile);
  if (problems.length) {
    formMessage.textContent = problems[0];
    formMessage.classList.add("error");
    return;
  }

  formMessage.textContent = "Plan updated.";
  formMessage.classList.remove("error");
  const targets = calculateTargets(profile);
  currentPlan = createPlan(profile, targets);
  renderTargets(targets, profile);
  renderMeals();
  renderGroceries();
  renderChart();
  saveState(profile);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  shuffleOffset += 1;
  generate();
});

form.addEventListener("input", () => {
  window.clearTimeout(autoGenerateTimer);
  autoGenerateTimer = window.setTimeout(generate, 250);
});

form.addEventListener("change", () => {
  window.clearTimeout(autoGenerateTimer);
  generate();
});

daySelect.addEventListener("change", () => {
  renderMeals();
  renderGroceries();
});

document.querySelector("#weekStrip").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-day]");
  if (!button) return;
  daySelect.value = button.dataset.day;
  renderMeals();
  renderGroceries();
});

groceryScope.addEventListener("change", renderGroceries);
themeSelect.addEventListener("change", () => {
  applyTheme(themeSelect.value);
  saveState(getProfile());
});

adherence.addEventListener("input", () => {
  renderChart();
  saveState(getProfile());
});

document.querySelector("#mealList").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-feedback]");
  if (!button) {
    return;
  }

  const mealCard = event.target.closest(".meal-card");
  const mealName = mealCard.dataset.meal;
  const nextFeedback = button.dataset.feedback;
  appState.feedback[mealName] = appState.feedback[mealName] === nextFeedback ? "" : nextFeedback;
  if (!appState.feedback[mealName]) {
    delete appState.feedback[mealName];
  }
  generate();
});

document.querySelector("#logProgressBtn").addEventListener("click", () => {
  const profile = getProfile();
  const entry = {
    date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    weight: Number(document.querySelector("#currentWeight").value || profile.weight),
    adherence: Number(adherence.value)
  };
  appState.progress.push(entry);
  profile.weight = entry.weight;
  document.querySelector("#weight").value = entry.weight;
  generate();
});

document.querySelector("#shuffleBtn").addEventListener("click", () => {
  shuffleOffset += 1;
  generate();
});

document.querySelector("#printBtn").addEventListener("click", () => window.print());

document.querySelector("#copyBtn").addEventListener("click", async () => {
  const text = [...document.querySelectorAll("#groceryList li")]
    .map((item) => item.firstChild.textContent.trim())
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const groceryText = document.createElement("textarea");
    groceryText.value = text;
    groceryText.setAttribute("readonly", "");
    groceryText.className = "sr-only";
    document.body.appendChild(groceryText);
    groceryText.select();
    document.execCommand("copy");
    groceryText.remove();
  }
  document.querySelector("#copyBtn").textContent = "Copied";
  setTimeout(() => {
    document.querySelector("#copyBtn").textContent = "Copy";
  }, 1200);
});

document.querySelector("#resetBtn").addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  appState = { theme: "garden", progress: [], feedback: {} };
  form.reset();
  applyTheme("garden");
  document.querySelector("#name").value = "Student User";
  document.querySelector("#email").value = "student@example.com";
  document.querySelector("#goalLoss").checked = true;
  document.querySelector("input[value='highProtein']").checked = true;
  adherence.value = 78;
  shuffleOffset = 0;
  generate();
});

loadState();
generate();
