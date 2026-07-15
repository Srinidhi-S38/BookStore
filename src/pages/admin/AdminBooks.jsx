import { useState, useEffect, useRef } from 'react';
import {
  getBooks, getCategories, createBook, updateBook, deleteBook
} from '../../services/api';
import Spinner from '../../components/Spinner';

const emptyForm = {
  title: '', author: '', isbn: '', price: '', discountPrice: '',
  description: '', category: '', stock: '', publisher: '', publishedYear: '',
  language: 'English', pages: '', featured: false, bestseller: false,
};

const AdminBooks = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const data = await getBooks({ search, limit: 100 });
      setBooks(data.books || data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const init = async () => {
      const catData = await getCategories();
      setCategories(catData);
    };
    init();
  }, []);

  useEffect(() => { fetchBooks(); }, [search]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setCoverFile(null);
    setPreview('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (book) => {
    setEditing(book._id);
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      price: book.price || '',
      discountPrice: book.discountPrice || '',
      description: book.description || '',
      category: book.category?._id || book.category || '',
      stock: book.stock || '',
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || '',
      language: book.language || 'English',
      pages: book.pages || '',
      featured: book.featured || false,
      bestseller: book.bestseller || false,
    });
    setPreview(book.coverImage || '');
    setCoverFile(null);
    setError('');
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);
      if (editing) {
        await updateBook(editing, fd);
      } else {
        await createBook(fd);
      }
      setShowModal(false);
      fetchBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save book.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBook(id);
      setDeleteConfirm(null);
      fetchBooks();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Manage Books</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{books.length} books total</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200 dark:shadow-none"
        >
          <span>+</span> Add Book
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
        <input
          type="text"
          placeholder="Search books by title, author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
      </div>

      {/* Books Table */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  {['Cover', 'Title & Author', 'Category', 'Price', 'Stock', 'Rating', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-300 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {books.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-slate-400">No books found.</td></tr>
                ) : books.map((book) => (
                  <tr key={book._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3">
                      <img
                        src={book.coverImage || `https://picsum.photos/seed/${book._id}/40/55`}
                        alt={book.title}
                        className="w-10 h-14 object-cover rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-white text-sm line-clamp-1">{book.title}</p>
                      <p className="text-xs text-slate-400">{book.author}</p>
                      <div className="flex gap-1 mt-1">
                        {book.featured && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Featured</span>}
                        {book.bestseller && <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full">Bestseller</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                      {book.category?.name || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-800 dark:text-white text-sm">${book.price}</p>
                      {book.discountPrice && (
                        <p className="text-xs text-emerald-500">${book.discountPrice}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${book.stock <= 5 ? 'bg-red-100 text-red-600' : book.stock <= 20 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        {book.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                      ⭐ {book.rating?.toFixed(1) || '0.0'} ({book.numReviews || 0})
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(book)}
                          className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(book._id)}
                          className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700 z-10">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {editing ? 'Edit Book' : 'Add New Book'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="bg-red-50 text-red-600 rounded-lg p-3 text-sm">{error}</div>}

              {/* Cover Image */}
              <div className="flex gap-4 items-start">
                <div
                  onClick={() => fileRef.current.click()}
                  className="w-24 h-32 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center cursor-pointer hover:border-violet-500 transition-colors overflow-hidden"
                >
                  {preview ? (
                    <img src={preview} alt="cover" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400 text-sm text-center px-2">📷 Cover</span>
                  )}
                </div>
                <input type="file" ref={fileRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <label className="col-span-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Title *</span>
                    <input required value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </label>
                  <label>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Author *</span>
                    <input required value={form.author} onChange={e => setForm(p => ({...p, author: e.target.value}))}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </label>
                  <label>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">ISBN</span>
                    <input value={form.isbn} onChange={e => setForm(p => ({...p, isbn: e.target.value}))}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </label>
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Description</span>
                <textarea rows={3} value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm resize-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Price *</span>
                  <input required type="number" step="0.01" value={form.price} onChange={e => setForm(p => ({...p, price: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Discount Price</span>
                  <input type="number" step="0.01" value={form.discountPrice} onChange={e => setForm(p => ({...p, discountPrice: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Stock *</span>
                  <input required type="number" value={form.stock} onChange={e => setForm(p => ({...p, stock: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Category</span>
                  <select value={form.category} onChange={e => setForm(p => ({...p, category: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  >
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Publisher</span>
                  <input value={form.publisher} onChange={e => setForm(p => ({...p, publisher: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Published Year</span>
                  <input type="number" value={form.publishedYear} onChange={e => setForm(p => ({...p, publishedYear: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Pages</span>
                  <input type="number" value={form.pages} onChange={e => setForm(p => ({...p, pages: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Language</span>
                  <input value={form.language} onChange={e => setForm(p => ({...p, language: e.target.value}))}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </label>
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(p => ({...p, featured: e.target.checked}))}
                    className="w-4 h-4 text-violet-600 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.bestseller} onChange={e => setForm(p => ({...p, bestseller: e.target.checked}))}
                    className="w-4 h-4 text-violet-600 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Bestseller</span>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700 transition-colors disabled:opacity-50">
                  {submitting ? 'Saving...' : editing ? 'Update Book' : 'Add Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Delete Book?</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBooks;
