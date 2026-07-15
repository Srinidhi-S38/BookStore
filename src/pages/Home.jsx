import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Truck, RotateCcw, BookOpen } from 'lucide-react';
import { getBooks, getCategories } from '../services/api';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

const Home = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats.slice(0, 8)); // show top 8

        const featuredRes = await getBooks({ sortBy: 'newest', limit: 4 });
        setFeaturedBooks(featuredRes.books);

        const bestSellersRes = await getBooks({ sortBy: 'rating', limit: 4 });
        setBestSellers(bestSellersRes.books);
      } catch (err) {
        console.error('Error loading homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/books?keyword=${keyword.trim()}`);
    } else {
      navigate('/books');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-16 animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-indigo-950 to-slate-950 text-white rounded-b-[2.5rem] py-20 px-4 md:px-8">
        {/* Glow circles */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-md border border-white/10 text-primary-200">
            <BookOpen className="w-3.5 h-3.5" /> Over 10,000+ Titles Available
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Discover Your Next Great{' '}
            <span className="bg-gradient-to-r from-primary-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Literary Adventure
            </span>
          </h1>

          <p className="text-slate-300 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Browse through hundreds of curated books on Programming, Science, Fiction, History, and Business from the world’s top authors. Enjoy secure checkout and fast delivery.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex items-center bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-xl border border-white/10">
            <div className="flex items-center flex-grow pl-3">
              <Search className="text-slate-400 w-5 h-5 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search books by title, author, category, or ISBN..."
                className="w-full bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm pr-2"
              />
            </div>
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-md shadow-primary-500/20 active:scale-95"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Services/Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-darkCard rounded-2xl border border-slate-100 dark:border-darkBorder shadow-sm">
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">Free Fast Shipping</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Free home delivery on orders over $50</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-darkCard rounded-2xl border border-slate-100 dark:border-darkBorder shadow-sm">
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">100% Secure Payments</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Your personal credit info is fully encrypted</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-darkCard rounded-2xl border border-slate-100 dark:border-darkBorder shadow-sm">
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">Easy Returns</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Return any damaged item within 14 days</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">Browse Categories</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Explore books across diverse popular subjects</p>
          </div>
          <Link to="/books" className="text-xs font-semibold text-primary-500 hover:text-primary-600 flex items-center space-x-1">
            <span>View All</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat, idx) => {
            // Curate color palettes for categories dynamically
            const colors = [
              'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400',
              'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400',
              'bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400',
              'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400',
              'bg-pink-50 dark:bg-pink-950/20 text-pink-600 dark:text-pink-400',
              'bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400',
              'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400',
              'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400',
            ];
            const colorClass = colors[idx % colors.length];

            return (
              <Link
                key={cat._id}
                to={`/books?category=${cat._id}`}
                className={`p-6 rounded-2xl flex flex-col items-center text-center shadow-sm hover:shadow-md transition-all border border-slate-100/50 dark:border-darkBorder/50 ${colorClass}`}
              >
                <span className="font-bold text-sm">{cat.name}</span>
                <span className="text-[10px] opacity-80 mt-1 line-clamp-1">{cat.description || 'View books'}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured/New Releases Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">New Releases</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Freshly published additions to our catalog</p>
          </div>
          <Link to="/books?sortBy=newest" className="text-xs font-semibold text-primary-500 hover:text-primary-600 flex items-center space-x-1">
            <span>See More</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featuredBooks.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">Best Selling Books</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Top-rated reads highly valued by our community</p>
          </div>
          <Link to="/books?sortBy=rating" className="text-xs font-semibold text-primary-500 hover:text-primary-600 flex items-center space-x-1">
            <span>See More</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {bestSellers.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
