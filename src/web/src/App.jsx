import { useEffect, useMemo, useState } from "react";

const STORE_SLUG = import.meta.env.VITE_STORE_SLUG || "green-basket";

function formatPrice(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(Number(value));
}

export default function App() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("qless-cart") || "{}");
  } catch {
    return {};
  }
});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
  localStorage.setItem("qless-cart", JSON.stringify(cart));
}, [cart]);

  useEffect(() => {
    let cancelled = false;

    async function loadStorefront() {
      setLoading(true);
      setError("");
      try {
        const [storeResponse, productsResponse] = await Promise.all([
          fetch(`/api/stores/${STORE_SLUG}/public`),
          fetch(`/api/stores/${STORE_SLUG}/products`)
        ]);

        if (!storeResponse.ok || !productsResponse.ok) {
          throw new Error("We couldn't load this store right now. Please try again.");
        }

        const [storePayload, productsPayload] = await Promise.all([
          storeResponse.json(),
          productsResponse.json()
        ]);

        if (!cancelled) {
          setStore(storePayload.data);
          setProducts(productsPayload.data || []);
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || "Something went wrong.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStorefront();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const values = [...new Set(products.map((product) => product.category).filter(Boolean))];
    return ["All", ...values];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery = !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        (product.description || "").toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, category]);

  const cartItems = useMemo(() => products
    .filter((product) => cart[product.id] > 0)
    .map((product) => ({ ...product, quantity: cart[product.id] })), [products, cart]);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
  const currency = store?.currency || "INR";

  function changeQuantity(product, amount) {
    setCart((current) => {
      const nextQuantity = Math.max(0, Math.min(product.stockQuantity, (current[product.id] || 0) + amount));
      const next = { ...current };
      if (nextQuantity === 0) delete next[product.id];
      else next[product.id] = nextQuantity;
      return next;
    });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Q-LESS home">
          <span className="brand-mark">Q</span>
          <span>Q-LESS</span>
        </a>
        <div className="topbar-note"><span className="live-dot" /> In-store digital shopping</div>
        <button className="cart-pill" onClick={() => document.getElementById("cart")?.scrollIntoView({ behavior: "smooth" })}>
          Cart <span>{cartCount}</span>
        </button>
      </header>

      <main>
        <section className="store-hero">
          <div className="hero-copy">
            <p className="eyebrow">YOUR STORE, IN YOUR POCKET</p>
            <h1>{store?.name || "Your neighbourhood store"}</h1>
            <p className="hero-description">Browse the shelves, add what you need, and keep your shopping moving.</p>
            <div className="store-meta"><span className="status-dot" /> Store catalogue <span className="meta-divider">·</span> Prices in {currency}</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-circle circle-one" />
            <div className="art-circle circle-two" />
            <div className="art-bag">✳</div>
            <span className="art-leaf leaf-one">⌁</span>
            <span className="art-leaf leaf-two">⌁</span>
          </div>
        </section>

        <section className="catalogue-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE GOOD STUFF</p>
              <h2>Shop the store</h2>
            </div>
            <span className="product-count">{products.length} {products.length === 1 ? "product" : "products"}</span>
          </div>

          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." />
          </label>

          <div className="category-row" aria-label="Product categories">
            {categories.map((item) => (
              <button key={item} className={category === item ? "category-chip selected" : "category-chip"} onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>

          {loading && <div className="state-card">Loading the store catalogue…</div>}
          {!loading && error && <div className="state-card error-state">{error}<button onClick={() => window.location.reload()}>Try again</button></div>}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="state-card">{products.length === 0 ? "This store hasn't added products yet." : "No products match your search."}</div>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="product-grid">
              {filteredProducts.map((product) => {
                const quantity = cart[product.id] || 0;
                const available = product.available && product.stockQuantity > 0;
                return (
                  <article className="product-card" key={product.id}>
                    <div className="product-visual">
                      <span className="product-category">{product.category || "STORE PICK"}</span>
                      <span className="product-illustration" aria-hidden="true">✳</span>
                    </div>
                    <div className="product-info">
                      <div className="product-title-row">
                        <h3>{product.name}</h3>
                        <span className={available ? "availability available" : "availability unavailable"}>{available ? "In stock" : "Sold out"}</span>
                      </div>
                      <p className="product-description">{product.description || "A quality pick from your local store."}</p>
                      <div className="product-bottom">
                        <div>
                          <strong className="product-price">{formatPrice(product.price, currency)}</strong>
                          <span className="stock-note">{product.stockQuantity} available</span>
                        </div>
                        {quantity === 0 ? (
                          <button className="add-button" disabled={!available} onClick={() => changeQuantity(product, 1)}>Add <span>＋</span></button>
                        ) : (
                          <div className="quantity-control">
                            <button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product, -1)}>−</button>
                            <strong>{quantity}</strong>
                            <button aria-label={`Add one ${product.name}`} disabled={quantity >= product.stockQuantity} onClick={() => changeQuantity(product, 1)}>＋</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="cart-section" id="cart">
          <div className="cart-heading">
            <div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Your basket <span>{cartCount}</span></h2></div>
            <span className="cart-caption">Your selections stay on this device for now</span>
          </div>
          {cartItems.length === 0 ? (
            <div className="empty-cart">Your basket is empty. Add something you love from the catalogue.</div>
          ) : (
            <div className="cart-panel">
              {cartItems.map((item) => (
                <div className="cart-line" key={item.id}>
                  <div><strong>{item.name}</strong><span>{formatPrice(item.price, currency)} each</span></div>
                  <div className="cart-line-right"><span>× {item.quantity}</span><strong>{formatPrice(Number(item.price) * item.quantity, currency)}</strong></div>
                </div>
              ))}
              <div className="cart-total"><span>Subtotal</span><strong>{formatPrice(cartTotal, currency)}</strong></div>
              <button className="checkout-button" disabled>Checkout coming in the next milestone</button>
              <p className="checkout-note">This is a catalogue and local cart prototype. No payment is collected yet.</p>
            </div>
          )}
        </section>
      </main>

      <footer><span>Q-LESS</span><span>Shop local. Skip the queue.</span></footer>
    </div>
  );
}