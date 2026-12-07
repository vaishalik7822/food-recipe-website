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
        '<img src="' + meal.strMealThumb + '" class="card-img-top">' +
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
  var response = await fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + id);
  var data = await response.json();
  var meal = data.meals[0];

  // The API gives ingredients as strIngredient1, strIngredient2 ... up to 20
  var ingredientsHtml = "";
  for (var i = 1; i <= 20; i++) {
    var ingredient = meal["strIngredient" + i];
    var measure = meal["strMeasure" + i];
    if (ingredient) {
      ingredientsHtml += "<li>" + measure + " " + ingredient + "</li>";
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


// Button clicks
searchBtn.addEventListener("click", searchRecipes);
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