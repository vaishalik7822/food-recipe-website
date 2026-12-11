# Food Recipe Website

A simple recipe website where users can search recipes, filter them by category, view ingredients and instructions, save their favorites, and explore a special Indian Food section.

## Features

- Search recipes by name
- Filter recipes by category (Beef, Chicken, Dessert, etc.)
- Recipe details popup with ingredients and instructions
- Add and remove favorite recipes (saved in the browser using localStorage)
- **Indian Food section**: one click shows Indian dishes like Kanda Poha, Masala Dosa, Pav Bhaji, Paneer Butter Masala, Dal Tadka and Misal Pav
- Responsive layout using Bootstrap

## Tech Used

- HTML5
- CSS3
- JavaScript (ES6, Fetch API, async/await)
- Bootstrap 5
- [TheMealDB API](https://www.themealdb.com/api.php) (free, no API key needed)

## How to Run

1. Download or clone this repository.
2. Open `index.html` in a web browser (an internet connection is required).

## Project Structure

```
food-recipe-website/
├── images/      # Photos for my own Indian recipes
├── index.html   # Page structure
├── style.css    # Custom styles
└── script.js    # Search, category filter, popup, favorites and Indian recipes
```

## What I Learned

- Fetching data from a public API with `fetch` and `async/await`
- Creating and updating HTML elements using JavaScript
- Saving data in the browser with `localStorage`
- Building a responsive layout with Bootstrap
- Solving a real problem: the API had very few Indian recipes, so I created my own recipe data in a JavaScript array and combined it with the API results using `concat()`

## Note

Built while learning web development, with help from AI tools. I studied the code and made changes to understand how it works.

## Live Demo
[food-recipes-website02.netlify.app](https://food-recipes-website02.netlify.app/)

## Author

Vaishali Kalshetti
