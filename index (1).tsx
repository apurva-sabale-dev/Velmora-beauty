import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Heart, Instagram, Menu, Minus, Plus, Search, ShoppingBag, Sparkles, Star, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { categories, products, skincareImage, hairBodyImage, type BeautyCategory, type Product } from "@/data/products";
import campaignImage from "@/assets/velmora-campaign.jpg";

type CartEntry = { productId: string; quantity: number };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VELMORA — Everyday beauty, beautifully you" },
      { name: "description", content: "Discover thoughtfully made makeup, skincare, haircare and bodycare at VELMORA. Beauty essentials for every shade, style and day." },
      { property: "og:title", content: "VELMORA — Everyday beauty, beautifully you" },
      { property: "og:description", content: "Beauty essentials made for every shade, every style and every day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const formatPrice = (value: number) => `₹${value.toLocaleString("en-IN")}`;

function HomePage() {
  const [activeCategory, setActiveCategory] = useState<BeautyCategory | "All">("All");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [panel, setPanel] = useState<"cart" | "wishlist" | null>(null);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    try {
      const savedCart: unknown = JSON.parse(window.localStorage.getItem("velmora-cart") ?? "[]");
      const savedWishlist: unknown = JSON.parse(window.localStorage.getItem("velmora-wishlist") ?? "[]");
      if (Array.isArray(savedCart)) setCart(savedCart.filter((item): item is CartEntry => typeof item?.productId === "string" && Number.isFinite(item?.quantity) && item.quantity > 0));
      if (Array.isArray(savedWishlist)) setWishlist(savedWishlist.filter((item): item is string => typeof item === "string"));
    } catch {
      window.localStorage.removeItem("velmora-cart");
      window.localStorage.removeItem("velmora-wishlist");
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem("velmora-cart", JSON.stringify(cart));
    window.localStorage.setItem("velmora-wishlist", JSON.stringify(wishlist));
  }, [cart, wishlist, isHydrated]);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const categoryMatches = activeCategory === "All" || product.category === activeCategory;
      const queryMatches = !normalizedQuery || `${product.name} ${product.category} ${product.type} ${product.description}`.toLowerCase().includes(normalizedQuery);
      return categoryMatches && queryMatches;
    });
    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
    if (sort === "new") result.sort((a, b) => b.id.localeCompare(a.id));
    return result;
  }, [activeCategory, query, sort]);

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const cartProducts = cart.flatMap((entry) => {
    const product = products.find((item) => item.id === entry.productId);
    return product ? [{ product, quantity: entry.quantity }] : [];
  });
  const cartTotal = cartProducts.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const wishlistProducts = wishlist.map((id) => products.find((item) => item.id === id)).filter((product): product is Product => Boolean(product));

  const addToCart = (product: Product) => {
    setCheckoutDone(false);
    setCart((current) => current.some((entry) => entry.productId === product.id)
      ? current.map((entry) => entry.productId === product.id ? { ...entry, quantity: entry.quantity + 1 } : entry)
      : [...current, { productId: product.id, quantity: 1 }]);
  };

  const changeQuantity = (productId: string, amount: number) => {
    setCart((current) => current.map((entry) => entry.productId === productId ? { ...entry, quantity: entry.quantity + amount } : entry).filter((entry) => entry.quantity > 0));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]);
  };

  const focusSearch = () => {
    document.getElementById("product-search")?.focus();
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToShop = () => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });

  const selectCategory = (category: BeautyCategory | "All") => {
    setActiveCategory(category);
    setMobileMenu(false);
    scrollToShop();
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <div className="announcement-bar flex min-h-9 items-center justify-center gap-2 px-4 text-center text-[10px] font-medium uppercase tracking-[0.13em]">
        <Sparkles className="size-3" aria-hidden="true" /> A little beauty, delivered free on orders over ₹499 <span aria-hidden="true">✳</span>
      </div>

      <header className="site-header sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-3 px-5 md:px-10">
          <Button aria-label="Open menu" variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenu((open) => !open)}>
            {mobileMenu ? <X /> : <Menu />}
          </Button>
          <a href="#top" className="brand-wordmark text-[27px] leading-none" aria-label="VELMORA home">VELMORA<span className="brand-period">.</span></a>
          <nav className={`main-nav ${mobileMenu ? "main-nav-open" : ""}`} aria-label="Main navigation">
            <a href="#top" onClick={() => setMobileMenu(false)}>Home</a>
            <button type="button" onClick={() => selectCategory("All")}>Shop all</button>
            {categories.map((category) => <button type="button" key={category.name} onClick={() => selectCategory(category.name)}>{category.name}</button>)}
            <a href="#journal" onClick={() => setMobileMenu(false)}>The journal</a>
          </nav>
          <div className="flex items-center gap-1">
            <Button aria-label="Search products" variant="ghost" size="icon" onClick={focusSearch}><Search /></Button>
            <Button aria-label={`Wishlist, ${wishlist.length} saved`} variant="ghost" size="icon" className="relative" onClick={() => setPanel("wishlist")}>
              <Heart />{wishlist.length > 0 && <span className="count-dot">{wishlist.length}</span>}
            </Button>
            <Button aria-label={`Shopping bag, ${cartCount} items`} variant="ghost" size="icon" className="relative" onClick={() => setPanel("cart")}>
              <ShoppingBag />{cartCount > 0 && <span className="count-dot">{cartCount}</span>}
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="campaign-shell mx-auto max-w-[1440px] px-4 pt-4 md:px-8 md:pt-7" aria-labelledby="campaign-title">
          <div className="campaign relative isolate overflow-hidden">
            <img className="campaign-photo" src={campaignImage} alt="Confident woman in soft rose-toned makeup" width={1600} height={1200} fetchPriority="high" />
            <div className="campaign-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> A softer kind of statement</p>
              <h1 id="campaign-title">Discover the<br />beauty of <em>being you.</em></h1>
              <p className="campaign-description">Beauty essentials made for every shade,<br className="hidden sm:block" /> every style and every day.</p>
              <Button onClick={scrollToShop} className="campaign-cta mt-7 h-12 rounded-none px-7 text-xs uppercase tracking-[0.13em]">
                Find your favourites <ArrowRight className="size-4" />
              </Button>
              <p className="campaign-note">Thoughtfully made. Always you.</p>
            </div>
            <span className="campaign-seal" aria-hidden="true">A LITTLE<br />LOVE, ALWAYS</span>
            <span className="campaign-index" aria-hidden="true">01 / 04</span>
          </div>
          <div className="campaign-under flex items-center justify-between py-3 text-[10px] uppercase tracking-[0.12em]">
            <span>Made for your every day</span><a href="#categories" className="inline-flex items-center gap-2">A world of VELMORA <ArrowDown className="size-3" /></a>
          </div>
        </section>

        <section id="categories" className="category-section mx-auto max-w-[1440px] px-5 py-14 md:px-10 md:py-24">
          <div className="section-heading flex flex-wrap items-end justify-between gap-5">
            <div><p className="eyebrow">Your ritual, your rules</p><h2>Find your kind<br className="sm:hidden" /> of <em>beautiful.</em></h2></div>
            <p className="max-w-[310px] pb-1 text-sm leading-relaxed text-muted-foreground">A good beauty day starts with what feels like you. Find your everyday favourites.</p>
          </div>
          <div className="category-grid mt-9 grid grid-cols-2 gap-3 md:mt-12 md:grid-cols-4 md:gap-5">
            {categories.map((category, index) => (
              <button className={`category-tile category-tile-${category.name.toLowerCase()} group text-left`} type="button" key={category.name} onClick={() => selectCategory(category.name)}>
                <span className="category-image-wrap"><img src={category.image} alt={`${category.name} collection`} width={1024} height={1024} loading="lazy" /><span className="category-number">0{index + 1}</span><span className="category-arrow"><ArrowUpRight className="size-4" /></span></span>
                <span className="mt-4 flex items-baseline justify-between gap-2"><span className="category-title">{category.name}</span><span className="category-count">{category.count}</span></span>
                <span className="mt-1 block text-xs text-muted-foreground">{category.note}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="shop" className="shop-section border-y border-border/60 bg-secondary/35 px-5 py-14 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1360px]">
            <div className="section-heading flex flex-wrap items-end justify-between gap-5">
              <div><p className="eyebrow">The good things</p><h2>Little things.<br className="sm:hidden" /> <em>Big love.</em></h2></div>
              <p className="pb-1 text-sm text-muted-foreground">Your next everyday favourite is right here.</p>
            </div>
            <div className="shop-toolbar mt-8 flex flex-col gap-4 border-b border-border pb-4 md:mt-10 md:flex-row md:items-center md:justify-between">
              <div className="category-tabs flex gap-2 overflow-x-auto pb-1" aria-label="Filter by category">
                {(["All", ...categories.map((category) => category.name)] as const).map((category) => (
                  <Button key={category} type="button" variant={activeCategory === category ? "default" : "ghost"} size="sm" className="shrink-0 rounded-none px-4 text-xs" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</Button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <label className="search-box flex min-w-0 flex-1 items-center gap-2 border-b border-input py-1 md:w-48 md:flex-none">
                  <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <input id="product-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find your thing" aria-label="Search products" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </label>
                <label className="sort-control flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">Sort by
                  <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products" className="max-w-32 bg-transparent py-1 text-xs text-foreground outline-none">
                    <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option><option value="new">Just landed</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="mb-5 mt-4 flex justify-between text-xs text-muted-foreground" aria-live="polite"><span>{visibleProducts.length} good things to discover</span>{(query || activeCategory !== "All") && <button type="button" className="underline underline-offset-4" onClick={() => { setQuery(""); setActiveCategory("All"); }}>Clear filters</button>}</div>
            {visibleProducts.length ? <div className="product-grid grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-2 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-10">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} isSaved={wishlist.includes(product.id)} onWishlist={() => toggleWishlist(product.id)} onAdd={() => addToCart(product)} />)}
            </div> : <div className="py-20 text-center"><p className="font-display text-3xl">Nothing here just yet.</p><p className="mt-2 text-sm text-muted-foreground">Try another search or category.</p></div>}
          </div>
        </section>

        <section className="routine-section mx-auto grid max-w-[1440px] grid-cols-1 md:grid-cols-[0.95fr_1.05fr]">
          <div className="routine-art relative min-h-[330px] overflow-hidden md:min-h-[540px]"><img src={skincareImage} alt="A dewy serum and cream for a soothing skincare ritual" width={1024} height={1024} loading="lazy" /><span className="routine-stamp">A little ritual<br />goes a long way</span></div>
          <div className="routine-copy flex flex-col justify-center px-7 py-12 md:px-[12%] md:py-16">
            <p className="eyebrow">Made for the in-between</p><h2>Make time<br />for <em>yourself.</em></h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">Slow mornings, long days, little wins. Meet the considered essentials that fit beautifully into your kind of day.</p>
            <Button variant="outline" onClick={() => selectCategory("Skincare")} className="mt-7 h-11 w-fit rounded-none px-5 text-xs uppercase tracking-[0.11em]">Explore skincare <ArrowRight className="size-4" /></Button>
            <span className="mt-9 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">01 / Everyday, your way</span>
          </div>
        </section>

        <section className="promise-section border-y border-border/60 px-5 py-12 md:px-10 md:py-16">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="promise-item px-4 py-5 text-center md:py-2"><span className="promise-icon"><Sparkles /></span><h3>Thoughtful by nature</h3><p>Ingredients chosen with care, and nothing extra.</p></div>
            <div className="promise-item px-4 py-5 text-center md:py-2"><span className="promise-icon"><Heart /></span><h3>Beauty without a rulebook</h3><p>Made for all the ways you show up as you.</p></div>
            <div className="promise-item px-4 py-5 text-center md:py-2"><span className="promise-icon"><ShoppingBag /></span><h3>A little goes a long way</h3><p>Everyday essentials that feel a little special.</p></div>
          </div>
        </section>

        <section id="journal" className="journal-section mx-auto max-w-[1440px] px-5 py-14 md:px-10 md:py-24">
          <div className="journal-heading flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Notes from the mirror</p><h2>A little <em>beauty talk.</em></h2></div><span className="text-xs uppercase tracking-[0.12em] text-muted-foreground">The VELMORA journal · Vol. 01</span></div>
          <div className="journal-grid mt-8 grid gap-5 md:mt-12 md:grid-cols-3">
            <article className="journal-card journal-card-feature"><img src={campaignImage} alt="A warm, natural beauty look" width={1600} height={1200} loading="lazy" /><p className="journal-meta">THE EVERYDAY EDIT · 4 MIN READ</p><h3>The beauty of showing up as yourself</h3><a href="#newsletter" className="journal-link">A note to you <ArrowUpRight className="size-4" /></a></article>
            <article className="journal-card"><img src={skincareImage} alt="A simple skincare ritual" width={1024} height={1024} loading="lazy" /><p className="journal-meta">SKIN NOTES · 3 MIN READ</p><h3>Your skin, your pace: a softer routine</h3><a href="#newsletter" className="journal-link">Take a peek <ArrowUpRight className="size-4" /></a></article>
            <article className="journal-card"><img src={hairBodyImage} alt="Body care essentials for a slow evening" width={1024} height={1024} loading="lazy" /><p className="journal-meta">LITTLE RITUALS · 5 MIN READ</p><h3>Small rituals for wonderfully ordinary days</h3><a href="#newsletter" className="journal-link">Read the note <ArrowUpRight className="size-4" /></a></article>
          </div>
        </section>

        <section className="quote-section px-5 py-14 text-center md:px-10 md:py-20">
          <p className="eyebrow justify-center">A little love from you</p><div className="mt-5 flex justify-center gap-1 text-primary" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="size-3.5 fill-current" />)}</div>
          <blockquote className="mx-auto mt-5 max-w-[750px] font-display text-3xl leading-snug md:text-[42px]">“My mornings feel a little more like <em>me</em> again.”</blockquote>
          <p className="mt-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">A note from our community</p>
        </section>

        <section id="newsletter" className="newsletter-section border-y border-border/60 px-5 py-12 md:px-10 md:py-16">
          <div className="mx-auto flex max-w-[1140px] flex-col justify-between gap-8 md:flex-row md:items-center">
            <div><p className="eyebrow">A note in your inbox</p><h2>Good things, <em>occasionally.</em></h2><p className="mt-3 text-sm text-muted-foreground">First dibs, little rituals and the odd love note.</p></div>
            <form className="newsletter-form flex w-full max-w-[440px] items-center border-b border-foreground/40" onSubmit={(event) => { event.preventDefault(); if (email.trim()) setSubscribed(true); }}>
              <input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setSubscribed(false); }} required placeholder="Your email address" aria-label="Your email address" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              <Button variant="ghost" size="icon" aria-label="Subscribe to newsletter" type="submit" className="shrink-0">{subscribed ? <Check /> : <ArrowRight />}</Button>
            </form>
          </div>
          {subscribed && <p className="mx-auto mt-3 max-w-[1140px] text-xs text-primary" role="status">You’re on the list. Look out for a little VELMORA note.</p>}
        </section>
      </main>

      <footer className="site-footer px-5 py-10 md:px-10 md:py-14">
        <div className="mx-auto grid max-w-[1360px] gap-9 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div><a href="#top" className="brand-wordmark text-[28px]">VELMORA<span className="brand-period">.</span></a><p className="mt-3 max-w-[250px] text-sm leading-6 text-muted-foreground">Everyday beauty.<br />Beautifully you.</p><a className="footer-social mt-5 inline-flex items-center gap-2" href="https://www.instagram.com/" aria-label="VELMORA on Instagram"><Instagram className="size-4" /> Instagram</a></div>
          <div><p className="footer-heading">Come explore</p>{categories.map((category) => <button className="footer-link block" type="button" key={category.name} onClick={() => selectCategory(category.name)}>{category.name}</button>)}</div>
          <div><p className="footer-heading">A little help</p><a className="footer-link block" href="#journal">Our journal</a><a className="footer-link block" href="#categories">Our story</a><a className="footer-link block" href="#newsletter">Get in touch</a></div>
          <div><p className="footer-heading">The little details</p><p className="footer-note">Made with care, for the everyday. Shipping is on us over ₹499.</p><p className="footer-note mt-3">© 2026 VELMORA. Made to feel like you.</p></div>
        </div>
        <div className="mx-auto mt-9 flex max-w-[1360px] justify-between border-t border-border pt-5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground"><span>Made for every shade, every style</span><span>India · ₹ INR</span></div>
      </footer>

      {panel && <div className="panel-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
        <aside className="side-panel" role="dialog" aria-modal="true" aria-label={panel === "cart" ? "Your shopping bag" : "Your wishlist"}>
          <div className="panel-header"><div><p className="eyebrow">A little VELMORA moment</p><h2>{panel === "cart" ? "Your bag" : "Your saved things"}</h2></div><Button variant="ghost" size="icon" aria-label="Close panel" onClick={() => setPanel(null)}><X /></Button></div>
          {panel === "cart" && checkoutDone ? <div className="panel-empty"><span className="panel-empty-icon"><Check /></span><h3>That’s a lovely choice.</h3><p>Your demo order is all set. Thanks for stopping by.</p><Button variant="outline" className="mt-5 rounded-none" onClick={() => { setCheckoutDone(false); setCart([]); setPanel(null); }}>Back to browsing</Button></div>
          : panel === "cart" ? <>
            {cartProducts.length ? <><div className="panel-items">{cartProducts.map(({ product, quantity }) => <div className="panel-item" key={product.id}><img src={product.image} alt={product.name} width={1024} height={1024} /><div className="min-w-0 flex-1"><p className="panel-item-category">{product.category}</p><h3>{product.name}</h3><p className="panel-item-price">{formatPrice(product.price)}</p><div className="quantity-stepper"><Button variant="ghost" size="icon" aria-label={`Decrease ${product.name} quantity`} onClick={() => changeQuantity(product.id, -1)}><Minus /></Button><span>{quantity}</span><Button variant="ghost" size="icon" aria-label={`Increase ${product.name} quantity`} onClick={() => changeQuantity(product.id, 1)}><Plus /></Button></div></div><Button variant="ghost" size="icon" aria-label={`Remove ${product.name}`} onClick={() => setCart((current) => current.filter((entry) => entry.productId !== product.id))}><X /></Button></div>)}</div><div className="panel-bottom"><div className="flex justify-between text-sm"><span>Subtotal</span><strong>{formatPrice(cartTotal)}</strong></div><p className="mt-2 text-xs text-muted-foreground">A complimentary delivery on orders over ₹499.</p><Button className="mt-4 h-12 w-full rounded-none text-xs uppercase tracking-[0.12em]" onClick={() => setCheckoutDone(true)}>Continue to demo checkout <ArrowRight /></Button></div></> : <EmptyPanel title="A little something belongs here." body="Find something you love and it’ll be waiting for you." onBrowse={() => { setPanel(null); scrollToShop(); }} />}
          </> : wishlistProducts.length ? <><div className="panel-items">{wishlistProducts.map((product) => <div className="panel-item" key={product.id}><img src={product.image} alt={product.name} width={1024} height={1024} /><div className="min-w-0 flex-1"><p className="panel-item-category">{product.category}</p><h3>{product.name}</h3><p className="panel-item-price">{formatPrice(product.price)}</p><Button variant="outline" size="sm" className="mt-2 rounded-none" onClick={() => addToCart(product)}>Add to bag</Button></div><Button variant="ghost" size="icon" aria-label={`Remove ${product.name} from wishlist`} onClick={() => toggleWishlist(product.id)}><X /></Button></div>)}</div><div className="panel-bottom"><Button className="h-12 w-full rounded-none text-xs uppercase tracking-[0.12em]" onClick={() => setPanel("cart")}>Go to your bag <ArrowRight /></Button></div></> : <EmptyPanel title="Save the things that feel like you." body="Tap the little heart on anything you love." onBrowse={() => { setPanel(null); scrollToShop(); }} />}
        </aside>
      </div>}
    </div>
  );
}

function ProductCard({ product, isSaved, onWishlist, onAdd }: { product: Product; isSaved: boolean; onWishlist: () => void; onAdd: () => void }) {
  return <article className={`product-card product-card-${product.category.toLowerCase()}`}>
    <div className="product-image-wrap"><img className="product-image" src={product.image} alt={product.name} width={1024} height={1024} loading="lazy" /><span className="product-tag">{product.tag}</span><Button variant="ghost" size="icon" aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={isSaved} className={`product-heart ${isSaved ? "product-heart-saved" : ""}`} onClick={onWishlist}><Heart className={isSaved ? "fill-current" : ""} /></Button><div className="product-add"><Button variant="secondary" onClick={onAdd} className="h-10 w-full rounded-none bg-background/95 text-xs uppercase tracking-[0.1em] hover:bg-background"><Plus className="size-4" /> Add to bag</Button></div></div>
    <div className="product-details"><div className="product-title-line"><div><p className="product-category">{product.category} <span>·</span> {product.type}</p><h3>{product.name}</h3></div><span className="product-rating"><Star className="size-3 fill-current" /> {product.rating}</span></div><div className="product-price-line"><span>{formatPrice(product.price)}</span><span className="product-original">{formatPrice(product.originalPrice)}</span><span className="product-discount">Save {Math.round((1 - product.price / product.originalPrice) * 100)}%</span></div></div>
  </article>;
}

function EmptyPanel({ title, body, onBrowse }: { title: string; body: string; onBrowse: () => void }) {
  return <div className="panel-empty"><span className="panel-empty-icon"><Heart /></span><h3>{title}</h3><p>{body}</p><Button variant="outline" className="mt-5 rounded-none" onClick={onBrowse}>Find your favourites <ArrowRight /></Button></div>;
}