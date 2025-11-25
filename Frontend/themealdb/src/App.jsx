import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5001/api';

function App() {
  const [meals, setMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false); 

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE}/meals/categories/list`);
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const searchMeals = async (query) => {
    if (!query.trim()) return;
    setLoading(true);
    setHasSearched(true);
    try {
      const response = await fetch(`${API_BASE}/meals/search?query=${encodeURIComponent(query)}`);
      const data = await response.json();
      setMeals(data.meals || []);
    } catch (error) {
      console.error('Error searching meals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMealsByCategory = async (category) => {
    setLoading(true);
    setHasSearched(true); 
    try {
      const response = await fetch(`${API_BASE}/meals/category/${encodeURIComponent(category)}`);
      const data = await response.json();
      setMeals(data.meals || []);
    } catch (error) {
      console.error('Error fetching meals by category:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRandomMeal = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/meals/random`);
      const data = await response.json();
      if (data.meals && data.meals[0]) {
        setSelectedMeal(data.meals[0]);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('Error fetching random meal:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMealDetails = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/meals/${id}`);
      const data = await response.json();
      if (data.meals && data.meals[0]) {
        setSelectedMeal(data.meals[0]);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('Error fetching meal details:', error);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMeal(null);
  };

  const extractIngredients = (meal) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push({ ingredient, measure });
      }
    }
    return ingredients;
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.split('v=')[1];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <h1 className="text-3xl font-bold text-gray-800">TheMealDB Explorer</h1>
              <p className="text-gray-600 mt-2">Finfactor Technologies </p>
            </div>
            <button
              onClick={fetchRandomMeal}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              I'm Feeling Hungry!
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <section className="mb-12">
          <div className="max-w-2xl mx-auto">
            <form onSubmit={(e) => { e.preventDefault(); searchMeals(searchQuery); }} className="relative">
              <div className="flex shadow-lg rounded-lg overflow-hidden">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for recipes (e.g., Chicken, Pasta, Cake...)"
                  className="flex-1 px-6 py-4 border-0 focus:outline-none focus:ring-2 focus:ring-orange-500 text-lg bg-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 font-semibold transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      Search
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Browse by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <button
                  key={category.strCategory}
                  onClick={() => fetchMealsByCategory(category.strCategory)}
                  className="group bg-white p-4 rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-orange-500 transform hover:scale-105 hover:-translate-y-1"
                >
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center group-hover:from-orange-200 group-hover:to-red-200 transition-colors duration-300">
                      <span className="text-lg">🍽️</span>
                    </div>
                    <h3 className="font-semibold text-gray-800 text-sm group-hover:text-orange-600 transition-colors duration-300">
                      {category.strCategory}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent"></div>
            </div>
          ) : meals.length > 0 ? (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                Found {meals.length} Recipe{meals.length !== 1 ? 's' : ''}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {meals.map((meal) => (
                  <div
                    key={meal.idMeal}
                    onClick={() => fetchMealDetails(meal.idMeal)}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 cursor-pointer overflow-hidden border border-gray-100"
                  >
                    {/* Image Container with Overlay */}
                    <div className="relative overflow-hidden">
                      <img
                        src={meal.strMealThumb}
                        alt={meal.strMeal}
                        className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* Quick Info Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-lg">
                          {meal.strCategory}
                        </span>
                      </div>
                      
                      <div className="absolute top-3 right-3 transform translate-x-12 group-hover:translate-x-0 transition-transform duration-300">
                        <div className="bg-white/90 backdrop-blur-sm text-orange-600 p-2 rounded-full shadow-lg">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    
          
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors duration-300">
                        {meal.strMeal}
                      </h3>
                      
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-2.003 2H8.032c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.498-.623.737-1.182.389-.907.673-2.142.766-3.556zm1.166 4.118c.454-1.147.748-2.572.837-4.118h1.946a6.004 6.004 0 01-2.783 4.118zm-6.268 0C6.412 13.97 6.118 12.546 6.03 11H4.083a6.004 6.004 0 002.783 4.118z" clipRule="evenodd" />
                          </svg>
                          <span>{meal.strArea}</span>
                        </div>
                        
                        <div className="flex items-center gap-1 text-orange-500 font-semibold">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                          </svg>
                          View Recipe
                        </div>
                      </div>
                      
                      {/* Progress Bar Animation */}
                      <div className="w-full bg-gray-200 rounded-full h-1">
                        <div className="bg-gradient-to-r from-orange-500 to-red-500 h-1 rounded-full transition-all duration-1000 group-hover:w-full w-0 group-hover:delay-300"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : hasSearched ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                <span className="text-3xl">🍽️</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No meals found</h3>
              <p className="text-gray-600 text-lg">Try searching with different keywords or browse categories!</p>
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                <span className="text-3xl">👨‍🍳</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">Welcome to TheMealDB Explorer!</h3>
              <p className="text-gray-600 text-lg">Search for recipes or browse categories to get started.</p>
            </div>
          )}
        </section>

        {/* Modal (unchanged) */}
        {isModalOpen && selectedMeal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="relative">
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 z-10"
                >
                  ✕
                </button>
                <img
                  src={selectedMeal.strMealThumb}
                  alt={selectedMeal.strMeal}
                  className="w-full h-64 object-cover"
                />
              </div>
              
              <div className="p-6">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">{selectedMeal.strMeal}</h2>
                
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-3 text-gray-800">📋 Ingredients</h3>
                    <ul className="space-y-2">
                      {extractIngredients(selectedMeal).map((item, index) => (
                        <li key={index} className="flex justify-between border-b border-gray-100 py-2">
                          <span className="text-gray-700">{item.ingredient}</span>
                          <span className="text-gray-500 font-medium">{item.measure}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-3 text-gray-800">ℹ️ Details</h3>
                    <div className="space-y-2">
                      <p><strong>Category:</strong> {selectedMeal.strCategory}</p>
                      <p><strong>Cuisine:</strong> {selectedMeal.strArea}</p>
                      <p><strong>Tags:</strong> {selectedMeal.strTags || 'None'}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 text-gray-800">👨‍🍳 Instructions</h3>
                  <div className="prose max-w-none text-gray-700">
                    {selectedMeal.strInstructions?.split('\n').map((paragraph, index) => (
                      <p key={index} className="mb-4">{paragraph}</p>
                    ))}
                  </div>
                </div>
                
                {selectedMeal.strYoutube && (
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-3 text-gray-800">🎥 Video Tutorial</h3>
                    <div className="aspect-w-16 aspect-h-9">
                      <iframe
                        src={getYouTubeEmbedUrl(selectedMeal.strYoutube)}
                        title={selectedMeal.strMeal}
                        className="w-full h-64 md:h-96 rounded-lg"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;