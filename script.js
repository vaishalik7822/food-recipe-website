// Food Recipe Website
// Data comes from the free TheMealDB API (no API key needed)

var searchInput = document.getElementById("searchInput");
var searchBtn = document.getElementById("searchBtn");
var favBtn = document.getElementById("favBtn");
var results = document.getElementById("results");
var heading = document.getElementById("heading");
var message = document.getElementById("message");
var modalTitle = document.getElementById("modalTitle");
var modalBody = document.getElementById("modalBody");
var categorySelect = document.getElementById("categorySelect");
var indianBtn = document.getElementById("indianBtn");

var myModal = new bootstrap.Modal(document.getElementById("recipeModal"));

// Favorites are stored in the browser using localStorage
var favorites = JSON.parse(localStorage.getItem("favorites")) || [];


// 1. Search recipes by name
async function searchRecipes() {
  var name = searchInput.value;
  message.innerText = "Loading...";
  heading.innerText = "Results for " + name;

  try {
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=" + name);
    var data = await response.json();
    showRecipes(data.meals);
  } catch (error) {
    message.innerText = "Something went wrong. Please check your internet.";
  }
}


// 2. Show recipe cards on the page
function showRecipes(meals) {
  results.innerHTML = "";

  if (meals == null || meals.length == 0) {
    message.innerText = "No recipes found.";
    return;
  }
  message.innerText = "";

  for (var i = 0; i < meals.length; i++) {
    var meal = meals[i];

    var col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-lg-3";
    col.innerHTML =
      '<div class="card recipe-card h-100">' +
        '<img src="' + meal.strMealThumb + '" class="card-img-top" alt="' + meal.strMeal + '">' +
        '<div class="card-body">' +
          '<h6 class="card-title">' + meal.strMeal + '</h6>' +
          '<button class="btn btn-sm btn-outline-primary me-2" onclick="openRecipe(' + meal.idMeal + ')">View</button>' +
          '<button class="btn btn-sm btn-outline-danger" onclick="addFavorite(' + meal.idMeal + ", '" + meal.strMeal.replace(/'/g, "") + "')\">Favorite</button>" +
        '</div>' +
      '</div>';

    results.appendChild(col);
  }
}


// 3. Open one recipe in the popup (modal)
async function openRecipe(id) {
  var meal;
  var ingredientsHtml = "";

  // My own Indian recipes have ids from 900001, so no API call is needed
  var indianMeal = findIndianRecipe(id);

  if (indianMeal != null) {
    meal = indianMeal;
    meal.strArea = "Indian";
    for (var j = 0; j < meal.ingredients.length; j++) {
      ingredientsHtml += "<li>" + meal.ingredients[j] + "</li>";
    }
  } else {
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + id);
    var data = await response.json();
    meal = data.meals[0];

    // The API gives ingredients as strIngredient1, strIngredient2 ... up to 20
    for (var i = 1; i <= 20; i++) {
      var ingredient = meal["strIngredient" + i];
      var measure = meal["strMeasure" + i];
      if (ingredient) {
        ingredientsHtml += "<li>" + measure + " " + ingredient + "</li>";
      }
    }
  }

  modalTitle.innerText = meal.strMeal;
  modalBody.innerHTML =
    '<img src="' + meal.strMealThumb + '" class="img-fluid mb-3" style="max-height:250px">' +
    "<p><b>Category:</b> " + meal.strCategory + " | <b>Cuisine:</b> " + meal.strArea + "</p>" +
    "<h6>Ingredients</h6><ul>" + ingredientsHtml + "</ul>" +
    "<h6>Instructions</h6><p>" + meal.strInstructions + "</p>";

  myModal.show();
}


// 4. Add a recipe to favorites
function addFavorite(id, name) {
  for (var i = 0; i < favorites.length; i++) {
    if (favorites[i].id == id) {
      alert(name + " is already in favorites");
      return;
    }
  }
  favorites.push({ id: id, name: name });
  localStorage.setItem("favorites", JSON.stringify(favorites));
  alert(name + " added to favorites");
}


// 5. Show the favorites list
function showFavorites() {
  results.innerHTML = "";
  heading.innerText = "Your Favorites";

  if (favorites.length == 0) {
    message.innerText = "No favorites yet.";
    return;
  }
  message.innerText = "";

  for (var i = 0; i < favorites.length; i++) {
    var col = document.createElement("div");
    col.className = "col-12 col-md-4";
    col.innerHTML =
      '<div class="card"><div class="card-body">' +
        "<h6>" + favorites[i].name + "</h6>" +
        '<button class="btn btn-sm btn-outline-primary me-2" onclick="openRecipe(' + favorites[i].id + ')">View</button>' +
        '<button class="btn btn-sm btn-outline-secondary" onclick="removeFavorite(' + favorites[i].id + ')">Remove</button>' +
      "</div></div>";
    results.appendChild(col);
  }
}


// 6. Remove a recipe from favorites
function removeFavorite(id) {
  var newList = [];
  for (var i = 0; i < favorites.length; i++) {
    if (favorites[i].id != id) {
      newList.push(favorites[i]);
    }
  }
  favorites = newList;
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showFavorites();
}


// 7. Load all categories into the dropdown
async function loadCategories() {
  var response = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
  var data = await response.json();

  for (var i = 0; i < data.categories.length; i++) {
    var option = document.createElement("option");
    option.value = data.categories[i].strCategory;
    option.innerText = data.categories[i].strCategory;
    categorySelect.appendChild(option);
  }
}


// 8. Show recipes of the selected category
async function searchByCategory() {
  var category = categorySelect.value;

  if (category == "") {
    searchRecipes();
    return;
  }

  heading.innerText = "Category: " + category;
  message.innerText = "Loading...";

  try {
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=" + category);
    var data = await response.json();
    showRecipes(data.meals);
  } catch (error) {
    message.innerText = "Something went wrong. Please check your internet.";
  }
}


// 9. My own Indian recipes (TheMealDB has very few Indian dishes)
// ids start from 900001 so they never clash with API ids
var indianRecipes = [
  {
    idMeal: 900001,
    strMeal: "Kanda Poha",
    strMealThumb: "images/poha.jpg",
    strCategory: "Breakfast",
    ingredients: ["2 cups thick poha", "1 onion, chopped", "2 green chillies", "1/2 tsp mustard seeds", "8-10 curry leaves", "1/4 tsp turmeric", "2 tbsp peanuts", "Salt and sugar to taste", "Lemon juice and coriander"],
    strInstructions: "Rinse the poha and keep it aside for 5 minutes. Heat oil, add mustard seeds, peanuts, curry leaves and green chillies. Add onion and cook till soft. Add turmeric, salt and sugar, then mix in the poha. Cover and cook for 2 minutes. Finish with lemon juice and coriander."
  },
  {
    idMeal: 900002,
    strMeal: "Masala Dosa",
    strMealThumb: "images/masala-dosa.jpg",
    strCategory: "Breakfast",
    ingredients: ["2 cups dosa batter", "3 boiled potatoes, mashed", "1 onion, sliced", "1/2 tsp mustard seeds", "1/4 tsp turmeric", "8-10 curry leaves", "2 green chillies", "Salt to taste", "Oil or ghee"],
    strInstructions: "For the masala, heat oil, add mustard seeds, curry leaves, chillies and onion. Add turmeric, salt and the mashed potatoes and mix well. Heat a tawa, spread a ladle of batter thinly and drizzle oil. When crisp, place the potato masala in the centre, fold and serve with chutney and sambar."
  },
  {
    idMeal: 900003,
    strMeal: "Pav Bhaji",
    strMealThumb: "images/pav-bhaji.jpg",
    strCategory: "Street Food",
    ingredients: ["4 boiled potatoes", "1 cup mixed vegetables (peas, carrot, cauliflower), boiled", "2 onions, chopped", "3 tomatoes, chopped", "1 capsicum, chopped", "2 tbsp pav bhaji masala", "3 tbsp butter", "8 pav buns", "Salt, lemon and coriander"],
    strInstructions: "Heat butter, add onion and capsicum and cook for 3 minutes. Add tomatoes and cook till soft. Add the boiled vegetables and potatoes and mash everything well. Add pav bhaji masala, salt and a little water and simmer for 10 minutes. Toast the pav with butter and serve with onion, lemon and coriander."
  },
  {
    idMeal: 900004,
    strMeal: "Paneer Butter Masala",
    strMealThumb: "images/paneer-butter-masala.jpg",
    strCategory: "Vegetarian",
    ingredients: ["250 g paneer, cubed", "3 tomatoes", "1 onion", "10 cashews", "1 tsp ginger garlic paste", "1 tsp red chilli powder", "1 tsp garam masala", "2 tbsp butter", "2 tbsp cream", "1 tsp kasuri methi", "Salt to taste"],
    strInstructions: "Cook onion, tomatoes and cashews in a little butter, cool and blend into a smooth paste. Heat butter, add ginger garlic paste, then the paste, chilli powder and salt. Simmer for 10 minutes. Add paneer, garam masala, cream and kasuri methi and cook for 3 more minutes. Serve with roti or naan."
  },
  {
    idMeal: 900005,
    strMeal: "Dal Tadka",
    strMealThumb: "images/dal-tadka.jpg",
    strCategory: "Vegetarian",
    ingredients: ["1 cup toor dal", "1/2 tsp turmeric", "1 onion, chopped", "1 tomato, chopped", "1 tsp cumin seeds", "2 garlic cloves", "1 dry red chilli", "1/2 tsp red chilli powder", "2 tbsp ghee", "Salt and coriander"],
    strInstructions: "Pressure cook the dal with turmeric, salt and 3 cups of water for 3-4 whistles, then mash it. For the tadka, heat ghee, add cumin, garlic and dry red chilli. Add onion and tomato and cook till soft, then add chilli powder. Pour the tadka over the dal, boil for 2 minutes and garnish with coriander."
  },
  {
    idMeal: 900006,
    strMeal: "Misal Pav",
    strMealThumb: "images/misal-pav.jpg",
    strCategory: "Street Food",
    ingredients: ["2 cups sprouted moth beans (matki)", "2 onions, chopped", "1 tomato, chopped", "2 tbsp grated dry coconut", "1 tsp ginger garlic paste", "2 tsp misal or goda masala", "1 tsp red chilli powder", "1/4 tsp turmeric", "1/2 tsp mustard seeds", "1 cup farsan", "6 pav buns", "Lemon, coriander and salt"],
    strInstructions: "Pressure cook the sprouts with salt and turmeric for 1 whistle. Roast one onion and the dry coconut, then grind them into a paste. Heat oil, add mustard seeds, ginger garlic paste, tomato and the paste. Add chilli powder and misal masala and cook till oil separates. Add water and the sprouts and boil for 10 minutes to make the spicy kat (rassa). Serve in a bowl topped with farsan, chopped onion, coriander and lemon, with pav on the side."
  }
];

// Find one of my Indian recipes by its id
function findIndianRecipe(id) {
  for (var i = 0; i < indianRecipes.length; i++) {
    if (indianRecipes[i].idMeal == id) {
      return indianRecipes[i];
    }
  }
  return null;
}

// 10. Show Indian recipes: my own list + any Indian dishes from the API
async function showIndianRecipes() {
  heading.innerText = "Indian Food";
  message.innerText = "Loading...";
  categorySelect.value = "";

  var allMeals = indianRecipes.slice();

  try {
    var response = await fetch("https://www.themealdb.com/api/json/v1/1/filter.php?a=Indian");
    var data = await response.json();
    if (data.meals != null) {
      allMeals = allMeals.concat(data.meals);
    }
  } catch (error) {
    // If the API fails, we still show my own recipes
  }

  showRecipes(allMeals);
}


// Button clicks
searchBtn.addEventListener("click", searchRecipes);
indianBtn.addEventListener("click", showIndianRecipes);
favBtn.addEventListener("click", showFavorites);
categorySelect.addEventListener("change", searchByCategory);

// Press Enter to search
searchInput.addEventListener("keydown", function (event) {
  if (event.key == "Enter") {
    searchRecipes();
  }
});

// Show categories and some recipes when the page opens
loadCategories();
searchRecipes();