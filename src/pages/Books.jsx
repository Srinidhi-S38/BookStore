import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Filter, SlidersHorizontal, Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { getBooks, getCategories } from '../services/api';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

const Books = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);

  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Initialize and Sync Filters from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setKeyword(params.get('keyword') || '');
    setCategory(params.get('category') || '');
    setMinPrice(params.get('minPrice') || '');
    setMaxPrice(params.get('maxPrice') || '');
    setRating(params.get('rating') || '');
    setSortBy(params.get('sortBy') || 'newest');
    setPage(Number(params.get('page')) || 1);
  }, [location.search]);

  // Load Categories once
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch (err) {
        console.error('Error fetching categories', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch Books whenever filters change
  useEffect(() => {
    const fetchFilteredBooks = async () => {
      setLoading(true);
      try {
        const queryParams = {
          keyword,
          category,
          minPrice,
          maxPrice,
          rating,
          sortBy,
          page,
          limit: 9, // 9 per page
        };
        const data = await getBooks(queryParams);
        setBooks(data.books);
        setPages(data.pages || 1);
        setTotalBooks(data.totalBooks || 0);
      } catch (err) {
        console.error('Error fetching books', err);
      } finally {
        setLoading(false);
      }
    };
    
    // De-bounce or fetch directly
    fetchFilteredBooks();
  }, [keyword, category, minPrice, maxPrice, rating, sortBy, page]);

  // Update URL parameters
  const updateURL = (newParams) => {
    const params = new URLSearchParams(location.search);
    Object.keys(newParams).forEach((key) => {
      if (newParams[key] === null || newParams[key] === '') {
        params.delete(key);
      } else {
        params.set(key, newParams[key]);
      }
    });
    // Default page reset on filter update (unless page itself is changing)
    if (!newParams.hasOwnProperty('page')) {
      params.set('page', 1);
    }
    navigate(`/books?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setKeyword('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSortBy('newest');
    navigate('/books');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-darkBorder pb-4 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white">Explore Catalog</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Found {totalBooks} books matching your preferences</p>
        </div>

        <div className="flex items-center space-x-2 mt-4 md:mt-0">
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="md:hidden flex items-center space-x-1 px-4 py-2 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>

          {/* Sorting */}
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:inline" />
            <select
              value={sortBy}
              onChange={(e) => updateURL({ sortBy: e.target.value })}
              className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder text-slate-750 dark:text-white py-1.5 px-3 rounded-xl text-xs outline-none focus:border-primary-500"
            >
              <option value="newest">Newest Releases</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="title_asc">Title: A to Z</option>
              <option value="title_desc">Title: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* SIDEBAR FILTERS (Desktop) */}
        <aside className={`md:w-64 flex-shrink-0 ${showFiltersMobile ? 'block' : 'hidden'} md:block space-y-6`}>
          <div className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-2xl p-5 space-y-5 shadow-sm">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-primary-500" /> Filter Options
              </span>
              <button
                onClick={handleResetFilters}
                className="text-[10px] font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Keyword Search */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Search</label>
              <div className="relative">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Keyword..."
                  className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-3 pr-8 outline-none text-xs focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500"
                />
                <Search className="absolute right-2.5 top-2.5 text-slate-400 w-3.5 h-3.5" />
              </div>
            </div>

            {/* Category Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
              <select
                value={category}
                onChange={(e) => updateURL({ category: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none text-xs focus:bg-white focus:border-primary-500"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Price Range</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-2 outline-none text-xs focus:bg-white focus:border-primary-500"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-2 outline-none text-xs focus:bg-white focus:border-primary-500"
                />
              </div>
            </div>

            {/* Rating Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Minimum Rating</label>
              <select
                value={rating}
                onChange={(e) => updateURL({ rating: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none text-xs focus:bg-white focus:border-primary-500"
              >
                <option value="">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
                <option value="1">1+ Star</option>
              </select>
            </div>
          </div>
        </aside>

        {/* BOOKS GRID & PAGINATION */}
        <main className="flex-grow">
          {loading ? (
            <div className="h-[50vh] flex items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : books.length === 0 ? (
            <div className="h-[40vh] flex flex-col justify-center items-center text-center p-8 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-2xl">
              <SlidersHorizontal className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">No Books Found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                Try widening your price range, typing a different keyword, or resetting filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center items-center space-x-2 pt-4">
                  <button
                    disabled={page === 1}
                    onClick={() => updateURL({ page: page - 1 })}
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {[...Array(pages).keys()].map((pNum) => {
                    const actualPage = pNum + 1;
                    return (
                      <button
                        key={actualPage}
                        onClick={() => updateURL({ page: actualPage })}
                        className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                          page === actualPage
                            ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/20'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {actualPage}
                      </button>
                    );
                  })}

                  <button
                    disabled={page === pages}
                    onClick={() => updateURL({ page: page + 1 })}
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Books;
