import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, LogIn, LogOut, User, Plus, Edit2, Trash2, X } from 'lucide-react';
import { Hero } from '../components/hero';
import { Footer } from '../components/footer';

// Types
interface Recipe {
  id: number;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
  cuisine: string;
  caloriesPerServing: number;
  tags: string[];
  userId: number;
  image: string;
  rating: number;
  reviewCount: number;
  mealType: string[];
}

interface RecipesResponse {
  recipes: Recipe[];
  total: number;
  skip: number;
  limit: number;
}

interface AuthResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  token: string;
}

interface UserProfile {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

// API Service
const API_BASE = 'https://dummyjson.com';

const api = {
  async getRecipes(params: { skip?: number; limit?: number; sortBy?: string; order?: string; search?: string } = {}) {
    const { skip = 0, limit = 12, sortBy, order, search } = params;
    let url = `${API_BASE}/recipes`;
    
    if (search) {
      url += `/search?q=${encodeURIComponent(search)}`;
      url += `&skip=${skip}&limit=${limit}`;
    } else {
      url += `?skip=${skip}&limit=${limit}`;
    }
    
    if (sortBy && order) {
      url += `&sortBy=${sortBy}&order=${order}`;
    }
    
    const response = await fetch(url);
    return response.json() as Promise<RecipesResponse>;
  },

  async login(username: string, password: string) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return response.json() as Promise<AuthResponse>;
  },

  async getProfile(token: string) {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json() as Promise<UserProfile>;
  },

  async createRecipe(recipe: Partial<Recipe>, token: string) {
    const response = await fetch(`${API_BASE}/recipes/add`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(recipe)
    });
    return response.json();
  },

  async updateRecipe(id: number, recipe: Partial<Recipe>, token: string) {
    const response = await fetch(`${API_BASE}/recipes/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(recipe)
    });
    return response.json();
  },

  async deleteRecipe(id: number, token: string) {
    const response = await fetch(`${API_BASE}/recipes/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  }
};

// Components
const RecipeCard = ({ recipe }: { recipe: Recipe }) => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
    <img src={recipe.image} alt={recipe.name} className="w-full h-48 object-cover" />
    <div className="p-4">
      <h3 className="text-xl font-bold mb-2 truncate">{recipe.name}</h3>
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">{recipe.cuisine}</span>
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">{recipe.difficulty}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>⏱️ {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</span>
        <span>⭐ {recipe.rating.toFixed(1)}</span>
      </div>
    </div>
  </div>
);

const Pagination = ({ currentPage, totalPages, onPageChange }: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => (
  <div className="flex justify-center items-center gap-2 mt-8">
    <button
      onClick={() => onPageChange(currentPage - 1)}
      disabled={currentPage === 1}
      title="Previous page"
      className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
    >
      <ChevronLeft size={20} />
    </button>
    <span className="px-4">Page {currentPage} of {totalPages}</span>
    <button
      onClick={() => onPageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      title="Next page"
      className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
    >
      <ChevronRight size={20} />
    </button>
  </div>
);

const LoginModal = ({ onClose, onLogin }: { onClose: () => void; onLogin: (user: AuthResponse) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await api.login(username, password);
      onLogin(user);
      onClose();
    } catch {
      setError('Invalid credentials. Try: emilys / emilyspass');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Login</h2>
          <button onClick={onClose} title="Close login modal" className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              type="text"
              title="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="emilys"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              title="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="emilyspass"
              required
            />
          </div>
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <button
            type="submit"
            title="Submit login form"
            disabled={loading}
            className="w-full bg-orange-600 text-white py-2 rounded hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

const RecipeFormModal = ({ 
  recipe, 
  onClose, 
  onSave 
}: { 
  recipe?: Recipe; 
  onClose: () => void; 
  onSave: (recipe: Partial<Recipe>) => void;
}) => {
  const [formData, setFormData] = useState({
    name: recipe?.name || '',
    cuisine: recipe?.cuisine || '',
    difficulty: recipe?.difficulty || 'Easy',
    prepTimeMinutes: recipe?.prepTimeMinutes || 15,
    cookTimeMinutes: recipe?.cookTimeMinutes || 30,
    servings: recipe?.servings || 4,
    ingredients: recipe?.ingredients?.join('\n') || '',
    instructions: recipe?.instructions?.join('\n') || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      ingredients: formData.ingredients.split('\n').filter(i => i.trim()),
      instructions: formData.instructions.split('\n').filter(i => i.trim())
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl m-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">{recipe ? 'Edit Recipe' : 'Create Recipe'}</h2>
          <button onClick={onClose} title="Close modal" className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Recipe Name</label>
            <input
              type="text"
              title="Recipe name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Cuisine</label>
              <input
                type="text"
                title="Cuisine type"
                value={formData.cuisine}
                onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Difficulty</label>
              <select
                title="Difficulty level"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Prep Time (min)</label>
              <input
                type="number"
                title="Preparation time in minutes"
                value={formData.prepTimeMinutes}
                onChange={(e) => setFormData({ ...formData, prepTimeMinutes: +e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cook Time (min)</label>
              <input
                type="number"
                title="Cooking time in minutes"
                value={formData.cookTimeMinutes}
                onChange={(e) => setFormData({ ...formData, cookTimeMinutes: +e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Servings</label>
              <input
                type="number"
                title="Number of servings"
                value={formData.servings}
                onChange={(e) => setFormData({ ...formData, servings: +e.target.value })}
                className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ingredients (one per line)</label>
            <textarea
              title="Recipe ingredients"
              value={formData.ingredients}
              onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows={4}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Instructions (one per line)</label>
            <textarea
              title="Cooking instructions"
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows={4}
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              title={recipe ? 'Update recipe' : 'Create recipe'}
              className="flex-1 bg-orange-600 text-white py-2 rounded hover:bg-orange-700"
            >
              {recipe ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              title="Cancel editing"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main App
export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<AuthResponse | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>();

  const itemsPerPage = 12;

  const fetchRecipes = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getRecipes({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        sortBy,
        order: sortOrder,
        search: searchQuery
      });
      setRecipes(data.recipes);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, sortBy, sortOrder, searchQuery]);

  const fetchProfile = async (token: string) => {
    try {
      const profileData = await api.getProfile(token);
      setProfile(profileData);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  useEffect(() => {
    if (user?.token) {
      fetchProfile(user.token);
    }
  }, [user]);

  const handleLogin = (userData: AuthResponse) => {
    setUser(userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(null);
    setView('landing');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRecipes();
  };

  const handleCreateRecipe = async (recipeData: Partial<Recipe>) => {
    if (!user?.token) return;
    try {
      await api.createRecipe(recipeData, user.token);
      setShowRecipeModal(false);
      fetchRecipes();
    } catch (error) {
      console.error('Error creating recipe:', error);
    }
  };

  const handleUpdateRecipe = async (recipeData: Partial<Recipe>) => {
    if (!user?.token || !editingRecipe) return;
    try {
      await api.updateRecipe(editingRecipe.id, recipeData, user.token);
      setShowRecipeModal(false);
      setEditingRecipe(undefined);
      fetchRecipes();
    } catch (error) {
      console.error('Error updating recipe:', error);
    }
  };

  const handleDeleteRecipe = async (id: number) => {
    if (!user?.token || !confirm('Are you sure you want to delete this recipe?')) return;
    try {
      await api.deleteRecipe(id, user.token);
      fetchRecipes();
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  const totalPages = Math.ceil(total / itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-orange-600 cursor-pointer" onClick={() => setView('landing')} title="Go to home">
            RecipeHub
          </h1>
          <div className="flex gap-4 items-center">
            {view === 'landing' && (
              <button
                onClick={() => setView('dashboard')}
                title="Go to dashboard"
                className="px-4 py-2 text-orange-600 hover:text-orange-700"
              >
                Dashboard
              </button>
            )}
            {view === 'dashboard' && (
              <button
                onClick={() => setView('landing')}
                title="Go to recipes"
                className="px-4 py-2 text-orange-600 hover:text-orange-700"
              >
                Recipes
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-3">
                {profile && (
                  <div className="flex items-center gap-2">
                    <img src={profile.image} alt={profile.firstName} className="w-8 h-8 rounded-full" />
                    <span className="text-sm font-medium">{profile.firstName}</span>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                title="Login to your account"
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
              >
                <LogIn size={18} />
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Landing Page */}
      {view === 'landing' && (
        <>
          <Hero />
          
          <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Search and Filters */}
            <div className="mb-8 space-y-4">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search recipes..."
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <button
                  type="submit"
                  title="Search recipes"
                  className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  Search
                </button>
              </form>

              <div className="flex gap-4">
                <select
                  title="Sort by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="name">Name</option>
                  <option value="prepTimeMinutes">Prep Time</option>
                  <option value="cookTimeMinutes">Cook Time</option>
                  <option value="rating">Rating</option>
                </select>
                <select
                  title="Sort order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>
            </div>

            {/* Recipes Grid */}
            {loading ? (
              <div className="text-center py-12">Loading recipes...</div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {recipes.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>
          <Footer />
        </>
      )}

      {/* Dashboard */}
      {view === 'dashboard' && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Recipe Dashboard</h2>
            {user && (
              <button
                onClick={() => {
                  setEditingRecipe(undefined);
                  setShowRecipeModal(true);
                }}
                title="Create new recipe"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                <Plus size={18} />
                Create Recipe
              </button>
            )}
          </div>

          {!user ? (
            <div className="text-center py-12">
              <User size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Please login to manage recipes</p>
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-6 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
              >
                Login
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cuisine</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Difficulty</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recipes.map((recipe) => (
                    <tr key={recipe.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{recipe.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{recipe.cuisine}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{recipe.difficulty}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingRecipe(recipe);
                              setShowRecipeModal(true);
                            }}
                            title="Edit recipe"
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteRecipe(recipe.id)}
                            title="Delete recipe"
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLogin={handleLogin}
        />
      )}

      {showRecipeModal && (
        <RecipeFormModal
          recipe={editingRecipe}
          onClose={() => {
            setShowRecipeModal(false);
            setEditingRecipe(undefined);
          }}
          onSave={editingRecipe ? handleUpdateRecipe : handleCreateRecipe}
        />
      )}
    </div>
  );
}