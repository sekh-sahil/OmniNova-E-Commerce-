import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Search, ShoppingBag, UserRound, Heart, Star, Plus, Minus, Trash2,
  LayoutDashboard, Package, ClipboardList, Users, LogOut, Sparkles, ShieldCheck, Smartphone,
  Shirt, House, Dumbbell, Backpack, BadgePercent, Mail, ArrowUpRight, Pencil, Eye, EyeOff
} from 'lucide-react';
import api from './api';
import { useStore } from './store/StoreContext';

const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
const categories = [
  { name: 'Electronics', icon: Smartphone, image: 'photo-1498049794561-7780e7231661', tone: 'category-yellow', note: 'Smart picks for every day' },
  { name: 'Fashion', icon: Shirt, image: 'photo-1483985988355-763728e1935b', tone: 'category-violet', note: 'The feel-good wardrobe' },
  { name: 'Home & Living', icon: House, image: 'photo-1600210492486-724fe5c67fb0', tone: 'category-cream', note: 'Make room for better' },
  { name: 'Beauty', icon: Sparkles, image: 'photo-1596462502278-27bfdc403348', tone: 'category-pink', note: 'A little everyday ritual' },
  { name: 'Sports', icon: Dumbbell, image: 'photo-1517836357463-d25dfeac3438', tone: 'category-blue', note: 'Find your flow' },
  { name: 'Accessories', icon: Backpack, image: 'photo-1553062407-98eeb64c6a62', tone: 'category-green', note: 'The finishing touches' }
];

function getProductPayload(response) {
  const data = response?.data;
  if (!Array.isArray(data?.products) || !Number.isFinite(data.total)) {
    throw new Error('Invalid products API response: expected a products array and total count.');
  }
  return data;
}

function getProductRequestError(error) {
  if (error?.response) {
    return error.response.data?.message || `The products API returned HTTP ${error.response.status}.`;
  }
  if (error?.message?.startsWith('Invalid products API response:')) return error.message;
  if (error?.code === 'ERR_NETWORK') {
    return 'Could not reach the products API. Check that the backend is running and allows this frontend origin.';
  }
  return error?.message || 'Products could not be loaded.';
}

function ProductFetchError({ message, onRetry }) {
  return <div className="empty error product-fetch-error" role="alert">
    <p>{message}</p>
    <button className="btn btn-outline" type="button" onClick={onRetry}>Retry</button>
  </div>;
}

function Header() {
  const { cart, user, wishlist } = useStore();
  const [term, setTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState('');
  const nav = useNavigate();
  const location = useLocation();
  const [navParams] = useSearchParams();
  const activeCategory = navParams.get('category');
  const dealsActive = navParams.get('deals') === 'true';
  useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setSuggestionsError('');
      setSuggestionsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setSuggestionsLoading(true);
      setSuggestionsError('');
      api.get('/products', { params: { q: query, limit: 5 }, signal: controller.signal })
        .then(({ data }) => setSuggestions(data.products))
        .catch(() => {
          if (!controller.signal.aborted) {
            setSuggestions([]);
            setSuggestionsError('Suggestions are temporarily unavailable. Press Enter to search.');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setSuggestionsLoading(false);
        });
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const submit = e => {
    e.preventDefault();
    const query = term.trim();
    nav(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
    setSearchOpen(false);
  };
  const openProduct = product => {
    setTerm(product.name);
    setSearchOpen(false);
    nav(`/product/${product._id}`);
  };
  return <header className="header">
    <div className="nav wrap">
      <Link className="brand" to="/" aria-label="OmniNova home">OmniNova<span>.</span></Link>
      <form className="searchbox" role="search" onSubmit={submit} onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 140)}>
        <Search className="searchbox-icon" size={17} aria-hidden="true" />
        <input value={term} onChange={e => setTerm(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); }} placeholder="Search for products and brands" aria-label="Search for products and brands" aria-autocomplete="list" aria-expanded={searchOpen && term.trim().length > 1} />
        <button className="search-submit" type="submit" aria-label="Search"><Search size={17} /></button>
        {searchOpen && term.trim().length > 1 && <div className="search-suggestions" role="listbox" aria-label="Product suggestions">
          {suggestionsLoading ? <p className="suggestion-message">Searching products…</p> : suggestionsError ? <p className="suggestion-message">{suggestionsError}</p> : suggestions.length ? suggestions.map(product => <button className="suggestion-item" type="button" key={product._id} role="option" onMouseDown={e => e.preventDefault()} onClick={() => openProduct(product)}>
            <img src={product.image} alt="" />
            <span className="suggestion-copy"><b>{product.name}</b><small>{product.category}</small></span>
            <strong>{money(product.price)}</strong>
          </button>) : <p className="suggestion-message">No matching products. Press Enter to search.</p>}
        </div>}
      </form>
      <div className="navactions">
        <Link className="utility-link" to="/account" aria-label={user ? 'Account profile' : 'Sign in'}><UserRound size={18} /><span>{user ? 'Account' : 'Sign in'}</span></Link>
        <Link className="utility-link" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved items`}><span className="utility-icon"><Heart size={18} />{wishlist.length > 0 && <b>{wishlist.length}</b>}</span><span>Wishlist</span></Link>
        <Link className="utility-link" to="/cart" aria-label={`Cart, ${cart.reduce((s, x) => s + x.quantity, 0)} items`}><span className="utility-icon"><ShoppingBag size={18} />{cart.length > 0 && <b>{cart.reduce((s, x) => s + x.quantity, 0)}</b>}</span><span>Cart</span></Link>
      </div>
    </div>
    <nav className="category-nav" aria-label="Shop categories"><div className="category-nav-inner wrap">
      <NavLink className={!activeCategory && !dealsActive && location.pathname === '/shop' ? 'category-active' : ''} to="/shop" end>All Categories</NavLink>
      {categories.slice(0, 5).map(category => <NavLink className={activeCategory === category.name ? 'category-active' : ''} key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`}>{category.name}</NavLink>)}
      <NavLink className={`deals-link${dealsActive ? ' category-active' : ''}`} to="/shop?deals=true&sort=priceLow"><BadgePercent size={14} /> Today's Deals</NavLink>
      {user?.role === 'admin' && <Link className="admin-nav-link" to="/admin">Admin dashboard</Link>}
    </div></nav>
  </header>;
}

function ProductCard({ p }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const saved = wishlist.some(x => x._id === p._id);
  const discount = p.compareAtPrice > p.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  return <article className="product-card">
    <div className="product-photo">
      <Link to={`/product/${p._id}`} aria-label={`View ${p.name}`}><img src={p.image} alt={p.name} loading="lazy" /></Link>
      {discount > 0 && <span className="tag discount-tag">{discount}% OFF</span>}
      <button className={saved ? 'favorite-btn saved' : 'favorite-btn'} onClick={() => toggleWishlist(p)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
    </div>
    <div className="product-card-body">
      <div className="product-meta"><span>{p.category}</span><span className="rating"><Star size={12} fill="currentColor" /> {p.rating?.toFixed(1) || '4.5'}</span></div>
      <Link to={`/product/${p._id}`} className="product-name">{p.name}</Link>
      <div className="price-row"><span><b>{money(p.price)}</b>{discount > 0 && <del>{money(p.compareAtPrice)}</del>}</span>{discount > 0 && <small>{discount}% off</small>}</div>
      <button className="product-add" onClick={() => addToCart(p)} disabled={!p.stock}><ShoppingBag size={14} /> {p.stock ? 'Add to cart' : 'Sold out'}</button>
    </div>
  </article>;
}

function ProductSection({ eyebrow, title, products, link = '/shop', linkText = 'Shop the collection', id }) {
  if (!products.length) return null;
  return <section className="section wrap" id={id}>
    <div className="section-head"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><Link className="text-link" to={link}>{linkText} <ArrowRight size={16} /></Link></div>
    <div className="product-grid">{products.map(p => <ProductCard key={p._id} p={p} />)}</div>
  </section>;
}

function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [productsLoading, setProductsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [email, setEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setProductsLoading(true);
    setError('');
    api.get('/products', { params: { limit: 40 }, signal: controller.signal })
      .then(response => {
        const data = getProductPayload(response);
        if (active) setProducts(data.products);
      })
      .catch(requestError => {
        if (active && !controller.signal.aborted) {
          setProducts([]);
          setError(getProductRequestError(requestError));
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [retryCount]);
  const trending = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const bestSellers = products.filter(p => p.featured).slice(0, 4);
  const discounts = products.filter(p => p.compareAtPrice > p.price).sort((a, b) => (b.compareAtPrice - b.price) - (a.compareAtPrice - a.price)).slice(0, 4);
  const arrivals = products.slice(0, 4);
  const submitNewsletter = e => {
    e.preventDefault();
    setNewsletterMessage('Thanks for your interest — newsletter sign-up is coming soon.');
    setEmail('');
  };
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={14} /> THE EVERYDAY EDIT · 2026</span><h1>Good things.<br /><em>Well chosen.</em></h1>
        <p>Discover useful, beautiful essentials for the spaces you live in and the life you lead.</p><Link className="btn btn-yellow" to="/shop">Explore the collection <ArrowRight size={17} /></Link>
        <div className="hero-note"><span>01 / 06</span><i /> Thoughtfully selected, always.</div>
      </div>
      <div className="hero-image"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1400&q=85" alt="Curated modern living space" /></div>
    </section>
    <section className="trust-strip wrap"><span><ShieldCheck /> Considered quality</span><span><Package /> Easy delivery</span><span><Heart /> Made to be loved</span><span>Secure checkout</span></section>
    <section className="category-section wrap" id="categories"><div className="section-head"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Shop by category</h2></div><Link className="text-link" to="/shop">See everything <ArrowRight size={16} /></Link></div>
      <div className="category-grid">{categories.map(({ name, icon: Icon, image, tone, note }) => <Link className={`category-card ${tone}`} key={name} to={`/shop?category=${encodeURIComponent(name)}`}><img src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=700&q=80`} alt="" loading="lazy" /><div className="category-overlay"><Icon size={20} /><span>{note}</span><h3>{name}</h3><ArrowUpRight size={18} /></div></Link>)}</div>
    </section>
    {error ? <div className="wrap"><ProductFetchError message={error} onRetry={() => setRetryCount(count => count + 1)} /></div> : productsLoading ? <div className="wrap empty" aria-live="polite">Loading products…</div> : !products.length ? <div className="wrap empty">No published products are available yet.</div> : <>
      <ProductSection eyebrow="LOVED FOR A REASON" title="Trending now" products={trending} linkText="Explore trending" id="featured" />
      <section className="promo-band"><div className="promo-band-inner wrap"><div><span className="eyebrow">TODAY'S DEALS</span><h2>Good finds, at better prices.</h2><p>See the latest offers across everyday essentials and popular picks.</p></div><Link className="btn btn-dark" to="/shop?deals=true&sort=priceLow">Shop today's deals <ArrowRight size={16} /></Link></div></section>
      <ProductSection eyebrow="THE ONES YOU COME BACK FOR" title="Best sellers" products={bestSellers} />
      <ProductSection eyebrow="A LITTLE SOMETHING EXTRA" title="Special discounts" products={discounts} link="/shop" linkText="Shop all offers" />
      <ProductSection eyebrow="JUST LANDED" title="New arrivals" products={arrivals} />
    </>}
    <section className="newsletter"><div className="newsletter-inner wrap"><div className="newsletter-icon"><Mail size={24} /></div><div><span className="eyebrow">A NOTE FROM OMNINOVA</span><h2>Good things in your inbox.</h2><p>New finds, thoughtful tips and the occasional little treat.</p></div><form onSubmit={submitNewsletter}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" required type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} /><button className="btn btn-yellow">Keep me posted <ArrowRight size={16} /></button>{newsletterMessage && <small role="status">{newsletterMessage}</small>}</form></div></section>
    <Footer />
  </>;
}

function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [sort, setSort] = useState(params.get('sort') || 'newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const q = params.get('q') || '';
  const dealsOnly = params.get('deals') === 'true';
  useEffect(() => { setCategory(params.get('category') || 'All'); setSort(params.get('sort') || 'newest'); }, [params]);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');
    api.get('/products', { params: { q, category, sort, deals: dealsOnly ? 'true' : undefined, limit: 40 }, signal: controller.signal })
      .then(response => {
        const data = getProductPayload(response);
        if (active) {
          setProducts(data.products);
          setTotal(data.total);
        }
      })
      .catch(requestError => {
        if (active && !controller.signal.aborted) {
          setProducts([]);
          setTotal(null);
          setError(getProductRequestError(requestError));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, sort, dealsOnly, retryCount]);
  const selectCategory = value => {
    setCategory(value);
    setParams(current => {
      const next = new URLSearchParams(current);
      if (value === 'All') next.delete('category');
      else next.set('category', value);
      return next;
    });
  };
  return <><main className="wrap page"><div className="page-title"><span className="eyebrow">{dealsOnly ? "TODAY'S PICKS" : 'THE OMNINOVA EDIT'}</span><h1>{dealsOnly ? "Today's deals" : 'Shop the collection'}</h1><p>Useful things, thoughtfully selected.</p></div>
    <div className="shop-tools"><div className="chips">{['All', ...categories.map(c => c.name)].map(c => <button className={category === c ? 'chip active' : 'chip'} onClick={() => selectCategory(c)} key={c}>{c}</button>)}</div>
      <select value={sort} onChange={e => {
        const value = e.target.value;
        setSort(value);
        setParams(current => {
          const next = new URLSearchParams(current);
          next.set('sort', value);
          if (category === 'All') next.delete('category');
          else next.set('category', category);
          return next;
        });
      }} aria-label="Sort products"><option value="newest">Sort: Newest</option><option value="priceLow">Price: Low to high</option><option value="priceHigh">Price: High to low</option><option value="rating">Top rated</option></select></div>
    {loading ? <div className="empty" aria-live="polite">Loading products…</div> : error ? <ProductFetchError message={error} onRetry={() => setRetryCount(count => count + 1)} /> : products.length ? <div className="product-grid">{products.map(p => <ProductCard p={p} key={p._id} />)}</div> : <div className="empty">{total === 0 && !q && category === 'All' && !dealsOnly ? 'No published products are available yet.' : 'No products match these filters. Try another category or search.'}</div>}
  </main><Footer /></>;
}

function Wishlist() {
  const { wishlist } = useStore();
  return <><main className="wrap page"><div className="page-title"><span className="eyebrow">SAVED FOR LATER</span><h1>Your wishlist</h1><p>All the good things you have your eye on.</p></div>{wishlist.length ? <div className="product-grid">{wishlist.map((p, i) => <ProductCard key={p._id} p={p} index={i} />)}</div> : <div className="empty">Nothing saved just yet. <Link to="/shop" className="text-link">Find a favourite <ArrowRight size={16} /></Link></div>}</main><Footer /></>;
}

function ProductDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const { addToCart, wishlist, toggleWishlist } = useStore();
  useEffect(() => { api.get(`/products/${id}`).then(r => setP(r.data)).catch(() => setP(false)); }, [id]);
  if (p === null) return <div className="empty">Loading product...</div>;
  if (!p || p.published === false) return <div className="empty">Product not found. <Link to="/shop">Return to the collection</Link></div>;
  const saved = wishlist.some(x => x._id === p._id);
  const discount = p.compareAtPrice > p.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  return <><main className="wrap detail"><div className="detail-photo"><img src={p.image} alt={p.name} /></div><div className="detail-copy"><span className="eyebrow">{p.category} / {p.brand}</span><h1>{p.name}</h1><div className="rating"><Star size={15} fill="currentColor" /> {p.rating?.toFixed(1) || '4.5'} · Customer favourite</div>
    <h2>{money(p.price)} {discount > 0 && <><del>{money(p.compareAtPrice)}</del><span className="detail-discount">{discount}% off</span></>}</h2><p>{p.description}</p><p className={p.stock ? 'stock' : 'out'}>{p.stock ? `${p.stock} available` : 'Out of stock'}</p>
    <div className="detail-actions"><button disabled={!p.stock} className="btn btn-yellow" onClick={() => addToCart(p)}>Add to bag <ShoppingBag size={17} /></button><button className={saved ? 'btn btn-outline saved' : 'btn btn-outline'} onClick={() => toggleWishlist(p)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}</button></div><div className="detail-note">Complimentary shipping on orders over $100. Secure checkout.</div></div></main><Footer /></>;
}

function Cart() {
  const { cart, changeQty, removeFromCart, user } = useStore();
  const nav = useNavigate();
  const subtotal = cart.reduce((s, x) => s + x.price * x.quantity, 0);
  return <><main className="wrap page"><div className="page-title"><span className="eyebrow">YOUR SELECTION</span><h1>Shopping bag</h1></div>{!cart.length ? <div className="empty">Your bag is waiting for something lovely. <Link to="/shop" className="text-link">Explore the collection →</Link></div> : <div className="cart-layout"><div className="cart-items">{cart.map(x => <div className="cart-item" key={x._id}><img src={x.image} alt={x.name} /><div className="cart-info"><span>{x.category}</span><b>{x.name}</b><strong>{money(x.price)}</strong><div className="qty"><button onClick={() => changeQty(x._id, x.quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button><span>{x.quantity}</span><button onClick={() => changeQty(x._id, x.quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div></div><button className="icon-btn" onClick={() => removeFromCart(x._id)} aria-label={`Remove ${x.name}`}><Trash2 size={17} /></button></div>)}</div><aside className="summary"><h3>Order summary</h3><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Shipping</span><b>{subtotal >= 100 ? 'Complimentary' : money(subtotal ? 7.99 : 0)}</b></div><hr /><div className="summary-total"><span>Total</span><b>{money(subtotal + (subtotal && subtotal < 100 ? 7.99 : 0))}</b></div><button className="btn btn-dark full" onClick={() => user ? nav('/checkout') : nav('/account')}>Continue to checkout <ArrowRight size={16} /></button><small>Cash on Delivery · Secure order processing</small></aside></div>}</main><Footer /></>;
}

function Checkout() {
  const { cart, user, setCart } = useStore();
  const [form, setForm] = useState({ fullName: user?.name || '', line1: '', city: '', postalCode: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const submit = async e => { e.preventDefault(); setBusy(true); setError(''); try { const { data } = await api.post('/orders', { items: cart.map(x => ({ productId: x._id, quantity: x.quantity })), shippingAddress: form }); setCart([]); nav('/account', { state: { placed: data._id } }); } catch (err) { setError(err.response?.data?.message || 'Could not place order.'); } finally { setBusy(false); } };
  if (!cart.length) return <div className="empty">Your bag is empty. <Link to="/shop">Shop now</Link></div>;
  return <main className="wrap page narrow"><div className="page-title"><span className="eyebrow">ALMOST YOURS</span><h1>Delivery details</h1></div><form className="form-card" onSubmit={submit}>{['fullName', 'line1', 'city', 'postalCode', 'phone'].map(k => <label key={k}>{({ fullName: 'Full name', line1: 'Street address', city: 'City', postalCode: 'Postal code', phone: 'Phone number' })[k]}<input required value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}<p>Payment method: Cash on Delivery</p>{error && <p className="error">{error}</p>}<button className="btn btn-dark full" disabled={busy}>{busy ? 'Placing order...' : `Place order · ${money(cart.reduce((s, x) => s + x.price * x.quantity, 0))}`}</button></form></main>;
}

function Account({ initialMode = 'login' }) {
  const { user, login, register, logout } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  useEffect(() => { if (user) api.get('/orders/my').then(r => setOrders(r.data)).catch(() => setError('Your orders could not be loaded.')); }, [user]);
  const toggleMode = () => {
    const nextMode = mode === 'login' ? 'register' : 'login';
    if (location.pathname === '/login' || location.pathname === '/register') {
      navigate(nextMode === 'login' ? '/login' : '/register');
      return;
    }
    setMode(nextMode);
  };
  const submit = async e => { e.preventDefault(); setError(''); try { if (mode === 'login') await login(form.email, form.password); else await register(form.name, form.email, form.password); } catch (err) { setError(err.response?.data?.message || 'Unable to continue.'); } };
  if (user) return <main className="wrap page"><div className="page-title"><span className="eyebrow">YOUR OMNINOVA</span><h1>Hello, {user.name.split(' ')[0]}.</h1><p>{user.email} · {user.role}</p><button className="btn btn-outline" onClick={logout}>Sign out <LogOut size={16} /></button>{user.role === 'admin' && <Link className="btn btn-dark account-admin-link" to="/admin">Open admin dashboard</Link>}</div><h2 className="subheading">Your orders</h2>{orders.length ? orders.map(o => <div className="order-row" key={o._id}><div><b>Order #{o._id.slice(-7).toUpperCase()}</b><small>{new Date(o.createdAt).toLocaleDateString()}</small></div><span className="status">{o.status}</span><b>{money(o.total)}</b></div>) : <div className="empty">No orders yet. <Link to="/shop">Discover the collection</Link></div>}</main>;
  return <main className="wrap page narrow"><div className="page-title"><span className="eyebrow">WELCOME TO OMNINOVA</span><h1>{mode === 'login' ? 'Good to see you.' : 'Create your account.'}</h1><p>Sign in to keep your favourites and orders together.</p></div><form className="form-card" onSubmit={submit}>{mode === 'register' && <label>Your name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}<label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>{error && <p className="error">{error}</p>}<button className="btn btn-dark full">{mode === 'login' ? 'Sign in' : 'Create account'}</button><button type="button" className="text-link centered" onClick={toggleMode}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button></form></main>;
}

function Admin() {
  const { user } = useStore();
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('overview');
  const [msg, setMsg] = useState('');
  const blank = { name: '', description: '', category: 'Electronics', price: '', compareAtPrice: '', stock: '', rating: '4.5', image: '', featured: false, published: true };
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const load = () => Promise.all([api.get('/admin/dashboard'), api.get('/admin/products'), api.get('/admin/orders')]).then(([d, p, o]) => { setData(d.data); setProducts(p.data); setOrders(o.data); }).catch(e => setMsg(e.response?.data?.message || 'Admin data could not be loaded.'));
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]);
  if (!user || user.role !== 'admin') return <main className="wrap page empty">Administrator access required. <Link to="/account">Sign in with an admin account</Link>.</main>;
  const save = async e => {
    e.preventDefault(); setMsg('');
    const payload = { ...form, price: Number(form.price), compareAtPrice: Number(form.compareAtPrice) || 0, stock: Number(form.stock), rating: Number(form.rating) };
    try { if (editingId) await api.put(`/admin/products/${editingId}`, payload); else await api.post('/admin/products', payload); setForm(blank); setEditingId(null); setMsg(editingId ? 'Product updated.' : 'Product created successfully.'); load(); }
    catch (e) { setMsg(e.response?.data?.message || 'Product could not be saved.'); }
  };
  const edit = p => { setEditingId(p._id); setForm({ name: p.name, description: p.description, category: p.category, price: p.price, compareAtPrice: p.compareAtPrice || '', stock: p.stock, rating: p.rating || 4.5, image: p.image, featured: Boolean(p.featured), published: p.published !== false }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const remove = async id => { if (!confirm('Delete this product?')) return; try { await api.delete(`/admin/products/${id}`); setMsg('Product deleted.'); load(); } catch (e) { setMsg(e.response?.data?.message || 'Delete failed.'); } };
  const publish = async p => { try { await api.put(`/admin/products/${p._id}`, { published: p.published === false }); setMsg(p.published === false ? 'Product published.' : 'Product unpublished.'); load(); } catch (e) { setMsg(e.response?.data?.message || 'Publish status could not be changed.'); } };
  const status = async (id, value) => { try { await api.patch(`/admin/orders/${id}/status`, { status: value }); load(); } catch (e) { setMsg(e.response?.data?.message || 'Status update failed.'); } };
  return <main className="admin-shell"><aside className="admin-side"><Link className="brand admin-brand" to="/">omni<span>nova</span></Link><small>ADMIN WORKSPACE</small>{[['overview', LayoutDashboard, 'Overview'], ['products', Package, 'Products'], ['orders', ClipboardList, 'Orders'], ['customers', Users, 'Customers']].map(([key, Icon, label]) => <button key={key} className={tab === key ? 'admin-tab selected' : 'admin-tab'} onClick={() => setTab(key)}><Icon size={17} />{label}</button>)}<Link className="admin-back" to="/">← Back to store</Link></aside>
    <section className="admin-main"><div className="admin-top"><div><span className="eyebrow">MANAGEMENT</span><h1>{tab[0].toUpperCase() + tab.slice(1)}</h1></div><span className="admin-user"><ShieldCheck size={17} /> {user.name}</span></div>{msg && <p className="notice" role="status">{msg}</p>}
      {tab === 'overview' && data && <><div className="stat-grid">{[['Gross sales', money(data.stats.revenue)], ['Total orders', data.stats.orders], ['Total customers', data.stats.customers], ['Total products', data.stats.products]].map(([k, v]) => <div className="stat-card" key={k}><span>{k}</span><b>{v}</b><small>All-time overview</small></div>)}</div>
        <div className="admin-panel"><h3>Recent orders</h3>{data.recentOrders.map(o => <div className="order-row" key={o._id}><div><b>#{o._id.slice(-7).toUpperCase()}</b><small>{o.user?.name || 'Customer'}</small></div><span className="status">{o.status}</span><b>{money(o.total)}</b></div>)}</div>
        <div className="admin-panel"><h3>Inventory status · low stock</h3>{data.lowStock.length ? data.lowStock.map(p => <div className="order-row" key={p._id}><b>{p.name}</b><span className={p.stock === 0 ? 'status status-low' : 'status'}>{p.stock} units left</span></div>) : <p className="admin-empty">All products have healthy stock.</p>}</div></>}
      {tab === 'products' && <><div className="admin-panel"><h3>{editingId ? 'Edit product' : 'Add a product'}</h3><form className="admin-form" onSubmit={save}>
        <label>Product name<input required maxLength="140" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(c => <option key={c.name}>{c.name}</option>)}{form.category === 'Home' && <option>Home</option>}</select></label>
        <label className="span-two">Description<textarea required maxLength="3000" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
        <label>Price<input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>
        <label>Original price (optional)<input type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={e => setForm({ ...form, compareAtPrice: e.target.value })} /></label>
        <label>Stock quantity<input required type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} /></label>
        <label>Rating<input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></label>
        <label className="span-two">Image URL<input required type="url" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} /></label>
        <label className="check-label"><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Feature on the homepage</label>
        <label className="check-label"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} /> Published in the shop</label>
        <div className="admin-form-actions"><button className="btn btn-dark">{editingId ? 'Save changes' : 'Create product'}</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel</button>}</div>
      </form></div><div className="admin-panel"><h3>Product catalogue · {products.length}</h3>{products.map(p => <div className="order-row product-admin-row" key={p._id}><img src={p.image} alt="" /><div><b>{p.name}</b><small>{p.category} · {p.stock} in stock · {p.published === false ? 'Draft' : 'Published'}</small></div><b>{money(p.price)}</b><button className="icon-btn" onClick={() => edit(p)} title="Edit product" aria-label={`Edit ${p.name}`}><Pencil size={16} /></button><button className="icon-btn publish-btn" onClick={() => publish(p)} title={p.published === false ? 'Publish product' : 'Unpublish product'} aria-label={p.published === false ? `Publish ${p.name}` : `Unpublish ${p.name}`}>{p.published === false ? <Eye size={16} /> : <EyeOff size={16} />}</button><button className="icon-btn" onClick={() => remove(p._id)} title="Delete product" aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button></div>)}</div></>}
      {tab === 'orders' && <div className="admin-panel"><h3>Manage orders</h3>{orders.map(o => <div className="order-row" key={o._id}><div><b>#{o._id.slice(-7).toUpperCase()}</b><small>{o.user?.name || 'Customer'} · {money(o.total)}</small></div><select value={o.status} onChange={e => status(o._id, e.target.value)}>{['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s}>{s}</option>)}</select></div>)}</div>}
      {tab === 'customers' && <div className="admin-panel"><h3>Customer directory</h3><Customers /></div>}
    </section></main>;
}

function Customers() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/customers').then(r => setList(r.data)).catch(() => setError('Customer list could not be loaded.')); }, []);
  if (error) return <p className="error">{error}</p>;
  return list.map(u => <div className="order-row" key={u._id}><b>{u.name}</b><span>{u.email}</span><small>{new Date(u.createdAt).toLocaleDateString()}</small></div>);
}

function Footer() {
  return <footer className="footer"><div className="wrap footer-inner"><div><Link className="brand footer-brand" to="/">omni<span>nova</span></Link><p>Thoughtful finds for everyday living.</p><span className="footer-note">A little more considered. A lot more you.</span></div>
    <div><b>Explore</b><Link to="/shop">Shop all</Link><Link to="/wishlist">Wishlist</Link><Link to="/account">My account</Link><Link to="/cart">Shopping bag</Link></div>
    <div><b>Our promise</b><span>Considered quality</span><span>Simple, secure checkout</span><span>Here to help</span></div></div><div className="wrap copyright">© 2026 OmniNova. Made for everyday.</div></footer>;
}

export default function App() {
  return <><Header /><Routes><Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} /><Route path="/wishlist" element={<Wishlist />} /><Route path="/product/:id" element={<ProductDetail />} /><Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} /><Route path="/account" element={<Account />} /><Route path="/login" element={<Account key="login" initialMode="login" />} /><Route path="/register" element={<Account key="register" initialMode="register" />} /><Route path="/admin" element={<Admin />} /><Route path="*" element={<div className="empty">Page not found. <Link to="/">Return home</Link></div>} /></Routes></>;
}
