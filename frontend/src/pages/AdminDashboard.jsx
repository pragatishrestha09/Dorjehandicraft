import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { normalizeImagePath } from '../data/sculptures';
import '../studio.css';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', group: 'WORKSPACE' },
  { id: 'sculptures', label: 'Sculptures', group: 'CATALOGUE' },
  { id: 'categories', label: 'Categories', group: '' },
  { id: 'enquiries', label: 'Enquiries', group: 'COMMUNITY' },
];

const CATEGORIES = ['Buddha', 'Tara', 'Deities', 'Others'];
const ENQUIRY_STATUSES = ['new', 'read', 'replied', 'archived'];
const TODAY_LABEL = new Date().toLocaleDateString('en-GB', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const EMPTY_PRODUCT = {
  name: '',
  category: 'Buddha',
  price: '',
  image: '/images/green-tara.jpg',
  dimensions: '',
  material: '',
  weight: '',
  description: '',
  featured: false,
  active: true,
};

function money(val) {
  return `NPR ${Number(val || 0).toLocaleString('en-IN')}`;
}

function formatDate(val) {
  if (!val) return '—';
  return new Date(val).toLocaleDateString('en-GB', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function statusTagClass(status) {
  if (['replied', 'Active', 'Featured'].includes(status)) return 'tag green';
  if (['archived', 'Archived'].includes(status)) return 'tag red';
  return 'tag';
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  const [adminUser, setAdminUser] = useState('');
  const [page, setPage] = useState('overview');
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalMode, setModalMode] = useState(null); // 'product' | 'delete' | 'enquiry'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, enqRes] = await Promise.all([
        fetch('/api/admin/products', { credentials: 'include' }),
        fetch('/api/admin/enquiries', { credentials: 'include' }),
      ]);
      const prodData = await prodRes.json().catch(() => ({}));
      const enqData = await enqRes.json().catch(() => ({}));

      if (prodData.success) setProducts(prodData.data || []);
      if (enqData.success) setEnquiries(enqData.data || []);
      setNotice('');
    } catch {
      setNotice('Refresh failed. Check your connection and try again.');
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch('/api/admin/me', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setAdminUser(data.admin?.username || 'Admin');
          return loadData();
        }
      })
      .catch(() => {
        if (!ignore) navigate('/admin/login', { replace: true });
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [navigate, loadData]);

  const openModal = (mode) => {
    setModalError('');
    setModalMode(mode);
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
    setModalMode(null);
    setEditingId(null);
    setSelectedEnquiry(null);
    setModalError('');
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    openModal('product');
  };

  const handleOpenEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      category: product.category || 'Buddha',
      price: product.price ?? '',
      image: product.image || '/images/green-tara.jpg',
      dimensions: product.dimensions || '',
      material: product.material || '',
      weight: product.weight || '',
      description: product.description || '',
      featured: Boolean(product.featured),
      active: product.active !== undefined ? Boolean(product.active) : true,
    });
    openModal('product');
  };

  const handleOpenDelete = (product) => {
    setEditingId(product.id);
    setForm(product);
    openModal('delete');
  };

  const handleOpenEnquiry = (enq) => {
    setSelectedEnquiry(enq);
    openModal('enquiry');
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    navigate('/admin/login', { replace: true });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');

    const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setModalError(data.errors?.[0]?.msg || data.message || 'Could not save sculpture.');
        return;
      }
      closeModal();
      setNotice(editingId ? 'Sculpture updated.' : 'Sculpture added.');
      await loadData();
    } catch {
      setModalError('Server error while saving sculpture.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const res = await fetch(`/api/admin/products/${editingId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setModalError(data.message || 'Could not delete sculpture.');
        return;
      }
      closeModal();
      setNotice('Sculpture deleted.');
      await loadData();
    } catch {
      setModalError('Server error while deleting sculpture.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry((prev) => (prev ? { ...prev, status } : prev));
        }
      }
    } catch {
      setNotice('Failed to update enquiry status.');
    }
  };

  const handleExportCsv = () => {
    const rows =
      page === 'enquiries'
        ? [
            ['ID', 'Name', 'Email', 'Phone', 'Status', 'Created', 'Message'],
            ...enquiries.map((e) => [
              e.id,
              e.name,
              e.email,
              e.phone || '',
              e.status || 'new',
              e.created_at || '',
              `"${String(e.message || '').replace(/"/g, '""')}"`,
            ]),
          ]
        : [
            ['ID', 'Name', 'Category', 'Price NPR', 'Featured', 'Active'],
            ...products.map((p) => [
              p.id,
              `"${String(p.name || '').replace(/"/g, '""')}"`,
              p.category,
              p.price,
              p.featured ? 'Yes' : 'No',
              p.active ? 'Yes' : 'No',
            ]),
          ];

    const csv = rows.map((r) => r.join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = page === 'enquiries' ? 'workshop-enquiries.csv' : 'workshop-sculptures.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const q = search.toLowerCase().trim();
  const filteredProducts = products.filter(
    (p) =>
      `${p.name} ${p.category} ${p.id}`.toLowerCase().includes(q) &&
      (!filter || p.category === filter)
  );
  const filteredEnquiries = enquiries.filter(
    (e) =>
      `${e.name} ${e.email} ${e.message}`.toLowerCase().includes(q) &&
      (!filter || (e.status || 'new') === filter)
  );

  const activeCount = products.filter((p) => p.active !== false && p.active !== 0).length;
  const featuredCount = products.filter((p) => Boolean(p.featured)).length;
  const newEnquiryCount = enquiries.filter((e) => (e.status || 'new') === 'new').length;
  const catalogValue = products.reduce((sum, p) => sum + Number(p.price || 0), 0);

  if (loading) {
    return (
      <div className="hs">
        <aside>
          <div className="identity">
            <div>
              Himalayan<small>SACRED ARTS</small>
            </div>
          </div>
        </aside>
        <main>
          <div className="body" style={{ paddingTop: '48px' }}>
            Loading workshop…
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="hs">
      <aside>
        <div className="identity">
          <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
            <path d="M15 3C15 3 9 9 9 15C9 19.5 11.5 23 15 23C18.5 23 21 19.5 21 15C21 9 15 3 15 3Z" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4 15C4 15 9 12 15 15C21 18 26 15 26 15" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="15" cy="15" r="1.6" fill="currentColor" />
          </svg>
          <div>
            Himalayan<small>SACRED ARTS</small>
          </div>
        </div>

        <nav>
          {NAV_ITEMS.map((item) => (
            <div key={item.id}>
              {item.group && <small>{item.group}</small>}
              <button
                type="button"
                className={page === item.id ? 'selected' : ''}
                onClick={() => {
                  setPage(item.id);
                  setSearch('');
                  setFilter('');
                }}
              >
                {item.label}
              </button>
            </div>
          ))}
        </nav>

        <div className="who">
          <b>{adminUser}</b>
          <small>Administrator</small>
        </div>
      </aside>

      <main>
        <div className="rail">
          <span>WORKSHOP / ADMIN</span>
          <div>
            <Link to="/sculptures">View shop ↗</Link>
            <button type="button" onClick={loadData}>
              Refresh
            </button>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="notice" role="status">
          {notice}
        </div>

        <div className="title">
          <div>
            <small>{page === 'overview' ? TODAY_LABEL : 'Himalayan Sacred Arts'}</small>
            <h1>
              {page === 'overview'
                ? 'Workshop overview'
                : NAV_ITEMS.find((i) => i.id === page)?.label}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(page === 'sculptures' || page === 'enquiries') && (
              <button type="button" onClick={handleExportCsv}>
                Export CSV
              </button>
            )}
            {(page === 'overview' || page === 'sculptures') && (
              <button type="button" className="solid" onClick={handleOpenAdd}>
                + Add sculpture
              </button>
            )}
          </div>
        </div>

        {(page === 'sculptures' || page === 'enquiries') && (
          <div className="tools">
            <input
              aria-label="Search"
              placeholder={`Search ${page}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All</option>
              {(page === 'sculptures' ? CATEGORIES : ENQUIRY_STATUSES).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="body">
          {page === 'overview' && (
            <>
              <div className="numbers">
                <button
                  type="button"
                  className="metric"
                  onClick={() => setPage('sculptures')}
                >
                  <span>Catalog Value</span>
                  <strong>{money(catalogValue)}</strong>
                </button>
                <button
                  type="button"
                  className="metric"
                  onClick={() => setPage('sculptures')}
                >
                  <span>Active Sculptures</span>
                  <strong>{activeCount}</strong>
                </button>
                <button
                  type="button"
                  className="metric"
                  onClick={() => setPage('sculptures')}
                >
                  <span>Featured Pieces</span>
                  <strong>{featuredCount}</strong>
                </button>
                <button
                  type="button"
                  className="metric"
                  onClick={() => setPage('enquiries')}
                >
                  <span>New Enquiries</span>
                  <strong>{newEnquiryCount}</strong>
                </button>
              </div>

              <div className="pair">
                <section>
                  <div className="strip">
                    <h2>Recent Sculptures</h2>
                    <button
                      type="button"
                      className="link"
                      onClick={() => setPage('sculptures')}
                    >
                      All sculptures →
                    </button>
                  </div>
                  {products.length ? (
                    <div className="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Sculpture</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.slice(0, 5).map((p) => (
                            <tr key={p.id}>
                              <td>
                                <div className="pieceRow">
                                  <img src={normalizeImagePath(p.image)} alt="" />
                                  <div>
                                    <b>{p.name}</b>
                                    <small>HSA-{String(p.id).padStart(3, '0')}</small>
                                  </div>
                                </div>
                              </td>
                              <td>{p.category}</td>
                              <td>{money(p.price)}</td>
                              <td>
                                <span className={statusTagClass(p.active ? 'Active' : 'Archived')}>
                                  {p.active ? 'Active' : 'Archived'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="empty">No sculptures listed yet.</div>
                  )}
                </section>

                <section>
                  <div className="strip">
                    <h2>Category Breakdown</h2>
                    <button
                      type="button"
                      className="link"
                      onClick={() => setPage('categories')}
                    >
                      View all →
                    </button>
                  </div>
                  {CATEGORIES.map((cat) => {
                    const count = products.filter((p) => p.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        className="watch"
                        onClick={() => {
                          setPage('sculptures');
                          setFilter(cat);
                        }}
                      >
                        <div>
                          <b>{cat}</b>
                        </div>
                        <span>{count} pieces</span>
                      </button>
                    );
                  })}
                </section>
              </div>
            </>
          )}

          {page === 'sculptures' && (
            <section>
              {filteredProducts.length ? (
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Sculpture</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="pieceRow">
                              <img src={normalizeImagePath(p.image)} alt="" />
                              <div>
                                <b>{p.name}</b>
                                <small>HSA-{String(p.id).padStart(3, '0')}</small>
                              </div>
                            </div>
                          </td>
                          <td>{p.category}</td>
                          <td>{money(p.price)}</td>
                          <td>
                            <span className={statusTagClass(p.active ? 'Active' : 'Archived')}>
                              {p.active ? 'Active' : 'Archived'}
                            </span>{' '}
                            {Boolean(p.featured) && (
                              <span className="tag green">Featured</span>
                            )}
                          </td>
                          <td>
                            <button type="button" onClick={() => handleOpenEdit(p)}>
                              Edit
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleOpenDelete(p)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No sculptures match your filter.</div>
              )}
            </section>
          )}

          {page === 'categories' && (
            <section>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Listed Pieces</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((cat) => (
                      <tr key={cat}>
                        <td>
                          <b>{cat}</b>
                        </td>
                        <td>{products.filter((p) => p.category === cat).length}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => {
                              setPage('sculptures');
                              setFilter(cat);
                            }}
                          >
                            View pieces
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'enquiries' && (
            <section>
              {filteredEnquiries.length ? (
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Message</th>
                        <th>Received</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnquiries.map((enq) => (
                        <tr key={enq.id}>
                          <td>
                            <b>{enq.name}</b>
                            <small>{enq.email}</small>
                            {enq.phone && <small>{enq.phone}</small>}
                          </td>
                          <td className="copy">{enq.message}</td>
                          <td>{formatDate(enq.created_at)}</td>
                          <td>
                            <select
                              aria-label={`Status for ${enq.name}`}
                              value={enq.status || 'new'}
                              onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                            >
                              {ENQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button type="button" onClick={() => handleOpenEnquiry(enq)}>
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No enquiries to show yet.</div>
              )}
            </section>
          )}
        </div>
      </main>

      <dialog ref={dialogRef}>
        {modalMode === 'product' && (
          <form onSubmit={handleProductSubmit}>
            <h2>{editingId ? 'Edit sculpture' : 'Add sculpture'}</h2>
            <label>
              Piece name
              <input
                name="name"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>
            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Price in NPR
              <input
                name="price"
                type="number"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </label>
            <label>
              Image path or URL
              <input
                name="image"
                required
                value={form.image}
                onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              />
            </label>
            <label>
              Dimensions
              <input
                name="dimensions"
                value={form.dimensions}
                onChange={(e) => setForm((f) => ({ ...f, dimensions: e.target.value }))}
              />
            </label>
            <label>
              Material
              <input
                name="material"
                value={form.material}
                onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                required
                maxLength={1000}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </label>
            <div style={{ display: 'flex', gap: '18px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={form.featured}
                  onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                />
                Featured
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={form.active}
                  onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                />
                Active
              </label>
            </div>
            {modalError && <div role="alert">{modalError}</div>}
            <div className="end">
              <button type="button" onClick={closeModal}>
                Close
              </button>
              <button type="submit" className="solid" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        )}

        {modalMode === 'delete' && (
          <form onSubmit={handleConfirmDelete}>
            <h2>Delete {form.name}?</h2>
            <p>This removes the sculpture from the catalog.</p>
            {modalError && <div role="alert">{modalError}</div>}
            <div className="end">
              <button type="button" onClick={closeModal}>
                Close
              </button>
              <button type="submit" className="solid" disabled={saving}>
                {saving ? 'Deleting…' : 'Delete listing'}
              </button>
            </div>
          </form>
        )}

        {modalMode === 'enquiry' && selectedEnquiry && (
          <form onSubmit={(e) => { e.preventDefault(); closeModal(); }}>
            <h2>Enquiry from {selectedEnquiry.name}</h2>
            <p>
              <strong>Email:</strong> {selectedEnquiry.email}
              {selectedEnquiry.phone ? ` · ${selectedEnquiry.phone}` : ''}
            </p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{selectedEnquiry.message}</p>
            <label>
              Status
              <select
                value={selectedEnquiry.status || 'new'}
                onChange={(e) => handleEnquiryStatus(selectedEnquiry.id, e.target.value)}
              >
                {ENQUIRY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
            <div className="end">
              <button type="submit" className="solid">
                Close
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
