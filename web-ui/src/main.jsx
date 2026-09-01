import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./adminModal.js";
import "./serviceProvidersModal.js";
import "./endpointsModal.js";

const gateway = import.meta.env.VITE_GATEWAY_URL || "http://localhost:8080";
const restaurants = [
  {
    id: 1,
    name: "The Green Bowl",
    type: "Healthy bowls • Indian",
    rating: "4.8",
    time: "25–35 min",
    fee: "₹29",
    image: "🥗",
    color: "from-emerald-400 to-teal-600",
    offer: "20% OFF",
  },
  {
    id: 2,
    name: "Napoli Street",
    type: "Pizza • Italian",
    rating: "4.7",
    time: "30–40 min",
    fee: "₹39",
    image: "🍕",
    color: "from-orange-400 to-rose-500",
    offer: "Free delivery",
  },
  {
    id: 3,
    name: "Spice Theory",
    type: "North Indian • Biryani",
    rating: "4.6",
    time: "35–45 min",
    fee: "₹29",
    image: "🍛",
    color: "from-amber-400 to-red-500",
    offer: "Flat ₹100 OFF",
  },
];
const dishes = [
  {
    id: 11,
    name: "Harvest Protein Bowl",
    description: "Quinoa, greens, avocado, roasted vegetables",
    price: 349,
    image: "🥙",
  },
  {
    id: 12,
    name: "Paneer Tikka Bowl",
    description: "Smoky paneer, brown rice, fresh salad",
    price: 329,
    image: "🍲",
  },
  {
    id: 13,
    name: "Mango Matcha Cooler",
    description: "Fresh mango, matcha and coconut milk",
    price: 169,
    image: "🥭",
  },
];
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const Button = ({ className = "", children, ...props }) => (
  <button className={`btn-primary ${className}`} {...props}>
    {children}
  </button>
);
const Badge = ({ children, green = false }) => (
  <span
    className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-center text-xs font-bold leading-none ${green ? "bg-emerald-100 text-emerald-700" : "bg-tomato-50 text-tomato-600"}`}
  >
    {children}
  </span>
);
function Toast({ message }) {
  return (
    message && (
      <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2 animate-slide-up rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
        {message}
      </div>
    )
  );
}

function NavIcon({ name }) {
  const paths = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    orders: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    favorites: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    profile: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="9" cy="10" r=".75" fill="currentColor" stroke="none" />
        <circle cx="15" cy="10" r=".75" fill="currentColor" stroke="none" />
        <path d="M8.5 14a4.2 4.2 0 0 0 7 0" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function BottomNav({ page, setPage, cartCount }) {
  const nav = [
    {
      id: "home",
      icon: "home",
      label: "Home",
      iconColor: "bg-orange-100 text-orange-600",
      buttonColor: "bg-orange-50 text-orange-600 ring-orange-100",
    },
    {
      id: "search",
      icon: "search",
      label: "Search",
      iconColor: "bg-sky-100 text-sky-600",
      buttonColor: "bg-sky-50 text-sky-600 ring-sky-100",
    },
    {
      id: "orders",
      icon: "orders",
      label: "Orders",
      iconColor: "bg-violet-100 text-violet-600",
      buttonColor: "bg-violet-50 text-violet-600 ring-violet-100",
    },
    {
      id: "favorites",
      icon: "favorites",
      label: "Favorites",
      iconColor: "bg-rose-100 text-rose-600",
      buttonColor: "bg-rose-50 text-rose-600 ring-rose-100",
    },
    {
      id: "profile",
      icon: "profile",
      label: "Profile",
      iconColor: "bg-emerald-100 text-emerald-600",
      buttonColor: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
  ];
  return (
    <nav className="fixed bottom-3 left-1/2 z-30 flex w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 items-center justify-around rounded-[20px] border border-stone-200 bg-[#fffaf7]/95 px-2 py-1.5 shadow-[0_10px_30px_rgba(120,79,55,.16)] backdrop-blur">
      {nav.map(({ id, icon, label, iconColor, buttonColor }) => (
        <button
          key={id}
          onClick={() => setPage(id)}
          className={`group relative flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-bold ring-1 transition duration-200 ${buttonColor} ${
            page === id
              ? "shadow-sm ring-2"
              : "hover:-translate-y-0.5 hover:shadow-sm"
          }`}
        >
          <span
            className={`grid h-8 w-8 place-items-center rounded-full leading-none transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 group-active:scale-90 ${iconColor} ${
              page === id ? "scale-105" : ""
            }`}
          >
            <NavIcon name={icon} />
          </span>
          {label}
          {id === "orders" && cartCount > 0 && (
            <i className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full border border-white bg-tomato-500 px-1 text-[9px] not-italic text-white">
              {cartCount}
            </i>
          )}
        </button>
      ))}
    </nav>
  );
}
function Login({ onLogin, onSignup, onForgot, toast }) {
  const [email, setEmail] = useState("customer@example.com"),
    [password, setPassword] = useState("password123"),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [remember, setRemember] = useState(true);
  async function submit(e) {
    e.preventDefault();
    if (!email.includes("@") || password.length < 6)
      return setError("Enter a valid email and password.");
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`${gateway}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.message || "Unable to sign in");
      onLogin({
        ...data,
        email: email.trim().toLowerCase(),
        remember,
      });
      toast("Welcome back — let’s find something delicious.");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8f7f5] p-3 sm:grid sm:place-items-center sm:p-6">
      <div className="pointer-events-none absolute -left-32 -top-36 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-rose-200/50 blur-3xl" />
      <section className="relative mx-auto grid min-h-[680px] w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/70 bg-white/70 shadow-[0_30px_80px_rgba(64,40,25,.16)] backdrop-blur-xl lg:grid-cols-[1.16fr_.84fr]">
        <aside className="relative hidden overflow-hidden lg:block">
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88"
            alt="Fresh colourful food bowl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/22 to-tomato-600/15" />
          <div className="relative flex h-full flex-col justify-between p-10 text-white">
            <div className="flex items-center gap-2 text-2xl font-black tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-lg text-tomato-500 shadow-lg">
                b
              </span>
              bite.
            </div>
            <div className="max-w-md animate-slide-up">
              <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] backdrop-blur">
                Delivery, delightfully simple
              </span>
              <h1 className="mt-5 text-5xl font-black leading-[1.04] tracking-tight">
                Good food is
                <br />a few taps away.
              </h1>
              <p className="mt-5 max-w-sm text-base leading-7 text-white/80">
                The dishes you love from neighbourhood favourites, delivered
                fresh to your door.
              </p>
              <div className="mt-8 flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-amber-200 text-sm">
                    ★
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-rose-200 text-sm">
                    ♥
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-emerald-200 text-sm">
                    ✓
                  </span>
                </div>
                <p className="text-sm font-medium text-white/90">
                  Loved by 20k+ foodies
                </p>
              </div>
            </div>
            <p className="text-xs font-medium text-white/60">
              © 2026 Bite Food Co. • Freshly made, thoughtfully delivered
            </p>
          </div>
        </aside>
        <section className="flex min-h-full items-center justify-center p-7 sm:p-12">
          <div className="w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between lg:hidden">
              <div className="flex items-center gap-2 text-xl font-black">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-tomato-500 text-sm text-white">
                  b
                </span>
                bite.
              </div>
              <span className="text-xs font-bold text-stone-400">
                WELCOME BACK
              </span>
            </div>
            <div className="mt-12 lg:mt-0">
              <p className="hidden text-xs font-bold uppercase tracking-[.18em] text-tomato-500 lg:block">
                Welcome back
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#222] sm:text-4xl">
                Sign in to Bite.
              </h2>
              <p className="mt-3 text-[15px] leading-6 text-stone-500">
                Your next favourite meal is waiting for you.
              </p>
            </div>
            <form onSubmit={submit} className="mt-9 space-y-5">
              <label className="block text-sm font-bold text-stone-700">
                Email address
                <div className="relative mt-2">
                  <span className="absolute left-4 top-3.5 text-stone-400">
                    ✉
                  </span>
                  <input
                    className="input pl-10"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </label>
              <label className="block text-sm font-bold text-stone-700">
                Password
                <div className="relative mt-2">
                  <span className="absolute left-4 top-3.5 text-stone-400">
                    ⌑
                  </span>
                  <input
                    className="input pl-10 pr-12"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((x) => !x)}
                    className="absolute right-3 top-2.5 rounded-lg px-2 py-1 text-sm font-semibold text-stone-400 hover:bg-stone-100"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
              <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-stone-500">
                  <input
                    className="h-4 w-4 accent-[#FF5A5F]"
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />{" "}
                  Remember me in this browser tab
                </label>
                <button
                  type="button"
                  onClick={onForgot}
                  className="font-bold text-tomato-600 hover:text-tomato-700"
                >
                  Forgot password?
                </button>
              </div>
              {error && (
                <p
                  role="alert"
                  className="rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              )}
              <Button
                className="w-full py-3.5 shadow-lg shadow-tomato-200 hover:shadow-xl hover:shadow-tomato-200"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <i className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Signing you in…
                  </span>
                ) : (
                  "Sign in to continue →"
                )}
              </Button>
            </form>
            <div className="my-7 flex items-center gap-3 text-xs font-medium text-stone-400 before:h-px before:flex-1 before:bg-stone-200 after:h-px after:flex-1 after:bg-stone-200">
              OR CONTINUE WITH
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => window.location.assign(`${gateway}/oauth2/authorization/google`)}
                className="btn gap-2 border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              >
                <span className="font-black text-[#4285F4]">G</span> Google
              </button>
              <button
                type="button"
                className="btn gap-2 border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              >
                <span className="text-lg leading-none">●</span> Apple
              </button>
            </div>
            <p className="mt-8 text-center text-sm text-stone-500">
              New to Bite?{" "}
              <button
                type="button"
                onClick={onSignup}
                className="font-bold text-tomato-600 hover:text-tomato-700"
              >
                Create an account
              </button>
            </p>
            <p className="mt-5 text-center text-xs leading-5 text-stone-400">
              By continuing, you agree to our{" "}
              <button className="underline">Terms</button> and{" "}
              <button className="underline">Privacy Policy</button>.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}
function AuthForm({ title, children, onBack }) {
  return <main className="grid min-h-screen place-items-center bg-[#f8f7f5] p-5"><section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-float"><button onClick={onBack} className="text-sm font-bold text-tomato-600">← Back to sign in</button><h1 className="mt-5 text-3xl font-black text-slate-900">{title}</h1>{children}</section></main>;
}

function Signup({ onBack, toast }) {
  const [email,setEmail]=useState(""), [password,setPassword]=useState(""), [confirm,setConfirm]=useState(""), [loading,setLoading]=useState(false), [error,setError]=useState(""), [success,setSuccess]=useState("");
  const submit=async e=>{e.preventDefault(); if(password.length<8) return setError("Use at least 8 characters."); if(password!==confirm) return setError("Passwords do not match."); setLoading(true);setError("");try { const r=await fetch(`${gateway}/api/auth/register`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})}); const d=await r.json().catch(()=>({})); if(!r.ok) throw Error(d.message||"Unable to create account"); setSuccess("Your account has been created. Redirecting to sign in…"); toast("Account created successfully."); window.setTimeout(onBack, 1200); } catch(e){setError(e.message)} finally {setLoading(false)}};
  return <AuthForm title="Create your Bite account" onBack={onBack}><form onSubmit={submit} className="mt-6 space-y-4"><input required className="input" type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><input required className="input" type="password" minLength="8" placeholder="Password (8+ characters)" value={password} onChange={e=>setPassword(e.target.value)}/><input required className="input" type="password" minLength="8" placeholder="Confirm password" value={confirm} onChange={e=>setConfirm(e.target.value)}/>{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}{success&&<p className="text-sm text-emerald-700">{success}</p>}<Button className="w-full py-3" disabled={loading}>{loading?"Creating account…":"Create account"}</Button></form></AuthForm>;
}

function ForgotPassword({ onBack }) {
  const [email,setEmail]=useState(""), [loading,setLoading]=useState(false), [message,setMessage]=useState(""), [error,setError]=useState("");
  const submit=async e=>{e.preventDefault();setLoading(true);setMessage("");setError("");try {const r=await fetch(`${gateway}/api/auth/password/reset/request`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});const d=await r.json().catch(()=>({}));if(!r.ok) throw Error(d.message||"Unable to send reset instructions");setMessage("Password reset instructions have been sent to your email.");} catch(e){setError(e.message)} finally {setLoading(false)}};
  return <AuthForm title="Reset your password" onBack={onBack}><p className="mt-2 text-sm text-stone-500">Enter your registered email to receive reset instructions.</p><form onSubmit={submit} className="mt-6 space-y-4"><input required className="input" type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>{message&&<p className="text-sm text-emerald-700">{message}</p>}{error&&<p role="alert" className="text-sm font-medium text-red-600">{error}</p>}<Button className="w-full py-3" disabled={loading}>{loading?"Sending…":"Send reset instructions"}</Button></form></AuthForm>;
}

function RestaurantCard({ restaurant, onOpen, favorite, toggleFavorite }) {
  return (
    <article className="group relative overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-float">
      <button onClick={onOpen} className="block w-full text-left">
        <div
          className={`relative grid h-36 place-items-center bg-gradient-to-br ${restaurant.color} text-6xl`}
        >
          <span className="transition group-hover:scale-110">
            {restaurant.image}
          </span>
          <Badge>{restaurant.offer}</Badge>
        </div>
        <div className="p-4">
          <h3 className="font-bold">{restaurant.name}</h3>
          <p className="mt-1 truncate text-sm text-stone-500">
            {restaurant.type}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs font-medium">
            <span>★ {restaurant.rating}</span>
            <i>•</i>
            <span>{restaurant.time}</span>
            <i>•</i>
            <span>{restaurant.fee}</span>
          </div>
        </div>
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(restaurant.id);
        }}
        className={`absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/70 bg-white/95 text-xl shadow-md backdrop-blur transition hover:scale-105 ${favorite ? "text-tomato-500" : "text-stone-400"}`}
        aria-label={
          favorite
            ? `Remove ${restaurant.name} from favorites`
            : `Add ${restaurant.name} to favorites`
        }
      >
        {favorite ? "♥" : "♡"}
      </button>
    </article>
  );
}
function Home({ setPage, openRestaurant, favorites, toggleFavorite }) {
  return (
    <>
      <header className="shell flex items-center justify-between py-5">
        <button className="text-left">
          <p className="font-black text-slate-900">Deliver to..</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-tomato-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>21 Park Street, Kolkata⌄</span>
          </p>
        </button>
        <button
          className="icon-btn border border-amber-300 hover:border-amber-400"
          aria-label="Notifications"
        >
          🔔
        </button>
      </header>
      <div className="shell">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500">
            <NavIcon name="search" />
          </span>
          <input
            onFocus={() => setPage("search")}
            className="input border-2 border-stone-300 pl-12 hover:border-stone-400 focus:border-tomato-400"
            placeholder="Search dishes, restaurants…"
          />
        </div>
        <section className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-r from-tomato-600 to-rose-500 p-6 text-white">
          <p className="text-sm font-bold text-white/80">WEEKEND SPECIAL</p>
          <h1 className="mt-1 text-3xl font-black leading-tight">
            Hungry? Save up to
            <br />
            40% today.
          </h1>
          <Button className="mt-5 bg-white text-tomato-600 hover:bg-stone-100">
            Explore offers →
          </Button>
        </section>
        <section className="mt-8">
          <div className="flex items-end justify-between">
            <h2 className="section-title">What are you craving?</h2>
            <button className="text-sm font-bold text-tomato-600">
              See all
            </button>
          </div>
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {[
              "🍕 Pizza",
              "🍔 Burgers",
              "🍛 Indian",
              "🥗 Healthy",
              "🍜 Asian",
              "☕ Café",
            ].map((x) => (
              <button key={x} className="chip bg-white">
                {x}
              </button>
            ))}
          </div>
        </section>
        <section className="mt-8">
          <div className="flex items-end justify-between">
            <h2 className="section-title">Popular near you</h2>
            <button className="text-sm font-bold text-tomato-600">
              See all
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <RestaurantCard
                key={r.id}
                restaurant={r}
                onOpen={() => openRestaurant(r)}
                favorite={favorites.includes(r.id)}
                toggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </section>
        <section className="mt-8">
          <h2 className="section-title">Made for you</h2>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-3">
            {dishes.map((d) => (
              <button
                onClick={() => openRestaurant(restaurants[0])}
                key={d.id}
                className="min-w-52 rounded-3xl bg-white p-4 text-left shadow-sm transition hover:shadow-float"
              >
                <div className="mb-3 grid h-28 place-items-center rounded-2xl bg-amber-50 text-5xl">
                  {d.image}
                </div>
                <p className="font-bold">{d.name}</p>
                <p className="mt-1 text-sm text-stone-500">{money(d.price)}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
function Restaurant({ restaurant, add, cart, setPage }) {
  const [tab, setTab] = useState("Menu"),
    [selected, setSelected] = useState(null);
  return (
    <div className="animate-slide-up">
      <div className="shell pt-4">
        <div
          className={`relative grid h-56 place-items-center overflow-hidden rounded-[2rem] bg-gradient-to-br ${restaurant.color} text-8xl sm:h-72`}
        >
          <button
            onClick={() => setPage("home")}
            className="absolute left-4 top-4 icon-btn"
          >
            ←
          </button>
          {restaurant.image}
        </div>
      </div>
      <div className="shell">
        <section className="relative z-10 -mt-5 rounded-3xl bg-white p-5 shadow-float">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-black">{restaurant.name}</h1>
              <p className="mt-1 text-sm text-stone-500">{restaurant.type}</p>
            </div>
            <button className="icon-btn">♡</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Badge green>★ {restaurant.rating}</Badge>
            <span>⏱ {restaurant.time}</span>
            <span>•</span>
            <span>{restaurant.fee} delivery</span>
          </div>
        </section>
        <div className="mt-6 flex gap-6 border-b border-stone-200">
          {["Menu", "Reviews", "Info"].map((t) => (
            <button
              onClick={() => setTab(t)}
              key={t}
              className={`pb-3 font-bold ${tab === t ? "border-b-2 border-tomato-500 text-tomato-600" : "text-stone-400"}`}
            >
              {t}
            </button>
          ))}
        </div>
        {tab === "Menu" ? (
          <section className="py-6">
            <h2 className="section-title">Most loved</h2>
            <div className="mt-4 space-y-3">
              {dishes.map((d) => (
                <article
                  key={d.id}
                  className="flex gap-4 rounded-3xl bg-white p-4 shadow-sm"
                >
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-amber-50 text-4xl">
                    {d.image}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{d.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-stone-500">
                      {d.description}
                    </p>
                    <p className="mt-2 font-bold">{money(d.price)}</p>
                  </div>
                  <button
                    onClick={() => setSelected(d)}
                    className="self-end rounded-xl border border-tomato-200 px-3 py-2 text-sm font-bold text-tomato-600 hover:bg-tomato-50"
                  >
                    Add
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <div className="py-8 text-stone-500">
            {tab === "Reviews"
              ? "★ 4.8 from 2,000+ happy customers"
              : "Open today • 10:00 AM – 11:00 PM"}
          </div>
        )}
      </div>
      {cart.length > 0 && (
        <button
          onClick={() => setPage("cart")}
          className="fixed bottom-20 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-xl"
        >
          <span>
            {cart.reduce((n, x) => n + x.quantity, 0)} item
            {cart.length > 1 ? "s" : ""} added
          </span>
          <b>View cart →</b>
        </button>
      )}
      {selected && (
        <ItemSheet
          item={selected}
          close={() => setSelected(null)}
          add={() => {
            add(selected);
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}
function ItemSheet({ item, close, add }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-slate-900/30 p-0 sm:items-center sm:justify-center sm:p-4">
      <div className="w-full animate-slide-up rounded-t-[2rem] bg-white p-6 sm:max-w-lg sm:rounded-[2rem]">
        <div className="flex justify-between">
          <div>
            <p className="text-5xl">{item.image}</p>
            <h2 className="mt-3 text-xl font-black">{item.name}</h2>
          </div>
          <button onClick={close} className="icon-btn">
            ×
          </button>
        </div>
        <p className="mt-3 text-stone-500">{item.description}</p>
        <div className="mt-5 rounded-2xl bg-stone-50 p-4">
          <p className="font-bold">Make it yours</p>
          <label className="mt-3 flex justify-between text-sm">
            Extra avocado{" "}
            <span>
              + ₹45 <input className="ml-2" type="checkbox" />
            </span>
          </label>
          <label className="mt-3 flex justify-between text-sm">
            Add spicy dressing <input type="checkbox" />
          </label>
        </div>
        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center rounded-xl bg-stone-100">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="px-3 py-2"
            >
              −
            </button>
            <b>{qty}</b>
            <button onClick={() => setQty(qty + 1)} className="px-3 py-2">
              ＋
            </button>
          </div>
          <Button
            className="flex-1"
            onClick={() => add({ ...item, quantity: qty })}
          >
            Add • {money(item.price * qty)}
          </Button>
        </div>
      </div>
    </div>
  );
}
function Cart({ cart, changeQty, remove, setPage }) {
  const subtotal = cart.reduce((s, x) => s + x.price * x.quantity, 0),
    fee = cart.length ? 29 : 0,
    total = subtotal + fee;
  return (
    <div className="shell animate-slide-up py-5">
      <header className="flex items-center gap-4">
        <button onClick={() => setPage("restaurant")} className="icon-btn">
          ←
        </button>
        <h1 className="text-2xl font-black">Your cart</h1>
      </header>
      {cart.length === 0 ? (
        <Empty
          title="Your cart is waiting"
          text="Find something delicious and add it here."
          action={() => setPage("home")}
          button="Browse restaurants"
        />
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {cart.map((x) => (
              <article key={x.id} className="card flex gap-3 p-4">
                <span className="grid h-14 w-14 place-items-center rounded-xl bg-amber-50 text-3xl">
                  {x.image}
                </span>
                <div className="flex-1">
                  <p className="font-bold">{x.name}</p>
                  <p className="mt-1 text-sm font-semibold">
                    {money(x.price * x.quantity)}
                  </p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => remove(x.id)}
                    className="text-sm text-stone-400"
                  >
                    Remove
                  </button>
                  <div className="rounded-xl bg-stone-100 px-2 py-1">
                    <button
                      onClick={() => changeQty(x.id, -1)}
                      className="px-2"
                    >
                      −
                    </button>
                    <b>{x.quantity}</b>
                    <button onClick={() => changeQty(x.id, 1)} className="px-2">
                      ＋
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="card mt-5 p-5">
            <p className="font-bold">Have a coupon?</p>
            <div className="mt-3 flex gap-2">
              <input className="input py-2" placeholder="Enter code" />
              <button className="btn-soft">Apply</button>
            </div>
          </div>
          <div className="mt-5 space-y-3 px-2 text-sm">
            <p className="flex justify-between">
              <span>Subtotal</span>
              <b>{money(subtotal)}</b>
            </p>
            <p className="flex justify-between">
              <span>Delivery fee</span>
              <b>{money(fee)}</b>
            </p>
            <p className="flex justify-between border-t pt-3 text-lg">
              <b>Total</b>
              <b>{money(total)}</b>
            </p>
          </div>
          <Button onClick={() => setPage("checkout")} className="mt-6 w-full">
            Proceed to checkout • {money(total)}
          </Button>
        </>
      )}
    </div>
  );
}
function Checkout({ cart, setPage, complete }) {
  const total = cart.reduce((s, x) => s + x.price * x.quantity, 0) + 29;
  return (
    <div className="shell animate-slide-up py-5">
      <header className="flex items-center gap-4">
        <button onClick={() => setPage("cart")} className="icon-btn">
          ←
        </button>
        <h1 className="text-2xl font-black">Checkout</h1>
      </header>
      <section className="card mt-6 p-5">
        <h2 className="font-bold">Delivery address</h2>
        <p className="mt-3 text-sm">
          ⌖ <b>Home</b>
          <br />
          <span className="ml-5 text-stone-500">
            21 Park Street, Kolkata 700016
          </span>
        </p>
        <button className="mt-3 text-sm font-bold text-tomato-600">
          Change
        </button>
      </section>
      <section className="card mt-4 p-5">
        <h2 className="font-bold">Payment method</h2>
        {["UPI •••• 7291", "Credit card •••• 1804", "Cash on delivery"].map(
          (x, i) => (
            <label className="mt-4 flex items-center justify-between" key={x}>
              <span>
                {i === 0 ? "◉" : "○"} {x}
              </span>
              {i === 0 && <Badge green>Selected</Badge>}
            </label>
          ),
        )}
      </section>
      <section className="card mt-4 p-5">
        <h2 className="font-bold">Delivery instructions</h2>
        <textarea
          className="input mt-3 min-h-20"
          placeholder="e.g. Leave at the door"
        />
      </section>
      <section className="mt-5 px-2">
        <h2 className="font-bold">Order summary</h2>
        {cart.map((x) => (
          <p key={x.id} className="mt-3 flex justify-between text-sm">
            <span>
              {x.quantity}× {x.name}
            </span>
            <b>{money(x.quantity * x.price)}</b>
          </p>
        ))}
        <p className="mt-4 flex justify-between border-t pt-4 text-lg">
          <b>Total</b>
          <b>{money(total)}</b>
        </p>
      </section>
      <Button onClick={complete} className="mt-6 w-full">
        Place order • {money(total)}
      </Button>
    </div>
  );
}
function Success({ setPage, order }) {
  return (
    <div className="shell grid min-h-[75vh] place-items-center text-center animate-pop">
      <div>
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-100 text-5xl">
          ✓
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-wider text-emerald-600">
          Order confirmed
        </p>
        <h1 className="mt-2 text-3xl font-black">Your food is on its way!</h1>
        <p className="mt-3 text-stone-500">
          Order #{order.id} • Arrives in about <b>28 minutes</b>
        </p>
        <div className="card mt-7 p-5 text-left">
          <p className="text-sm text-stone-500">Delivery to</p>
          <p className="mt-1 font-bold">⌖ 21 Park Street, Kolkata</p>
        </div>
        <Button className="mt-6 w-full" onClick={() => setPage("tracking")}>
          Track your order
        </Button>
        <button
          className="mt-4 font-bold text-tomato-600"
          onClick={() => setPage("home")}
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
function Tracking({ setPage }) {
  const steps = [
    "Order confirmed",
    "Preparing your food",
    "Picked up",
    "On the way",
    "Delivered",
  ];
  return (
    <div className="shell animate-slide-up py-5">
      <header className="flex items-center gap-4">
        <button onClick={() => setPage("orders")} className="icon-btn">
          ←
        </button>
        <div>
          <p className="text-sm text-stone-500">Order #FD-10248</p>
          <h1 className="text-2xl font-black">Arriving in 18 min</h1>
        </div>
      </header>
      <div className="mt-6 grid h-48 place-items-center rounded-3xl bg-gradient-to-br from-emerald-100 to-sky-100 text-center">
        <div>
          <p className="text-5xl">🛵</p>
          <p className="mt-2 font-bold text-emerald-800">
            Rider is 1.2 km away
          </p>
          <p className="text-sm text-emerald-700">Map preview • Live route</p>
        </div>
      </div>
      <section className="card mt-5 flex items-center gap-4 p-4">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-2xl">
          🧑🏽
        </div>
        <div className="flex-1">
          <p className="font-bold">Arjun is delivering your order</p>
          <p className="text-sm text-stone-500">★ 4.9 • 1,240 deliveries</p>
        </div>
        <button className="icon-btn">☎</button>
        <button className="icon-btn">◌</button>
      </section>
      <section className="card mt-5 p-5">
        <h2 className="font-bold">Order status</h2>
        <div className="mt-5 space-y-5">
          {steps.map((s, i) => (
            <div className="flex gap-4" key={s}>
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-xs ${i < 3 ? "bg-emerald-500 text-white" : i === 3 ? "border-4 border-tomato-100 bg-tomato-500 text-white" : "bg-stone-100 text-stone-400"}`}
              >
                {i < 3 ? "✓" : i + 1}
              </span>
              <div>
                <p className={`font-semibold ${i > 3 ? "text-stone-400" : ""}`}>
                  {s}
                </p>
                {i === 2 && (
                  <p className="text-sm text-stone-500">
                    Your rider has collected the order
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
function Orders({ setPage }) {
  const [tab, setTab] = useState("Active");
  const active = [
      {
        id: "FD-10248",
        name: "The Green Bowl",
        amount: 698,
        status: "On the way",
        eta: "18 min",
      },
    ],
    past = [
      {
        id: "FD-10091",
        name: "Napoli Street",
        amount: 559,
        status: "Delivered",
        eta: "Yesterday",
      },
    ];
  const list = tab === "Active" ? active : past;
  return (
    <div className="shell py-5">
      <h1 className="text-3xl font-black">Your orders</h1>
      <div className="mt-5 flex rounded-2xl bg-stone-100 p-1">
        {["Active", "Past"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl py-2 text-sm font-bold ${tab === t ? "bg-white text-tomato-600 shadow-sm" : "text-stone-500"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-4">
        {list.length ? (
          list.map((o) => (
            <article key={o.id} className="card p-5">
              <div className="flex justify-between">
                <div>
                  <p className="font-bold">{o.name}</p>
                  <p className="mt-1 text-sm text-stone-500">
                    #{o.id} • {o.eta}
                  </p>
                </div>
                <Badge green={tab === "Active"}>{o.status}</Badge>
              </div>
              <p className="mt-5 font-bold">{money(o.amount)}</p>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() =>
                    setPage(tab === "Active" ? "tracking" : "details")
                  }
                  className="btn-soft flex-1"
                >
                  {tab === "Active" ? "Track order" : "View details"}
                </button>
                <Button
                  onClick={() => setPage("restaurant")}
                  className="flex-1"
                >
                  {tab === "Active" ? "Get help" : "Reorder"}
                </Button>
              </div>
            </article>
          ))
        ) : (
          <Empty
            title="No orders here yet"
            text="Your delicious order history will appear here."
          />
        )}
      </div>
    </div>
  );
}
function Details({ setPage }) {
  return (
    <div className="shell py-5">
      <header className="flex items-center gap-4">
        <button onClick={() => setPage("orders")} className="icon-btn">
          ←
        </button>
        <div>
          <p className="text-sm text-stone-500">Delivered yesterday</p>
          <h1 className="text-2xl font-black">Order #FD-10091</h1>
        </div>
      </header>
      <section className="card mt-6 p-5">
        <h2 className="font-bold">Napoli Street</h2>
        <p className="mt-3 flex justify-between text-sm">
          <span>1× Margherita pizza</span>
          <b>₹429</b>
        </p>
        <p className="mt-3 flex justify-between text-sm">
          <span>1× Iced tea</span>
          <b>₹130</b>
        </p>
        <p className="mt-4 flex justify-between border-t pt-4">
          <b>Paid via UPI</b>
          <b>₹559</b>
        </p>
      </section>
      <section className="card mt-4 p-5">
        <h2 className="font-bold">Delivered to</h2>
        <p className="mt-2 text-sm text-stone-500">
          21 Park Street, Kolkata 700016
        </p>
      </section>
      <Button className="mt-6 w-full" onClick={() => window.print()}>
        Download receipt
      </Button>
    </div>
  );
}
function Profile({ logout, favorites, setPage, admin }) {
  const [newUser, setNewUser] = useState({
      name: "",
      email: "",
      phone: "",
      role: "CUSTOMER",
    }),
    [result, setResult] = useState(""),
    [profile, setProfile] = useState(null);
  const displayEmail =
    profile?.email ||
    admin.email ||
    (admin.role === "ADMIN" ? "admin@example.com" : "customer@example.com");
  const emailName = displayEmail
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  const displayName = profile?.name || admin.name || emailName || "User";
  const profileInitial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch(`${gateway}/api/users`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${admin.token}`,
          },
          signal: controller.signal,
        });
        if (!response.ok) return;

        const users = await response.json();
        const currentUser = users.find(
          (user) => user.email?.toLowerCase() === displayEmail.toLowerCase(),
        );
        if (currentUser) setProfile(currentUser);
      } catch (error) {
        if (error.name !== "AbortError") console.error(error);
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [admin.token, displayEmail]);

  const create = async (e) => {
    e.preventDefault();
    try {
      const r = await fetch(`${gateway}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${admin.token}`,
        },
        body: JSON.stringify(newUser),
      });
      const b = await r.json();
      if (!r.ok) throw Error(b.message || "Could not create user");
      setResult(`${b.name} created as ${b.role}`);
      setNewUser({ name: "", email: "", phone: "", role: "CUSTOMER" });
    } catch (e) {
      setResult(e.message);
    }
  };
  return (
    <div className="shell py-5">
      <div className="flex items-center gap-4">
        <div
          className="grid h-16 w-16 place-items-center rounded-full border-2 border-tomato-500 bg-tomato-100 text-3xl font-black text-tomato-600"
          aria-label={`${displayName} avatar`}
        >
          {profileInitial}
        </div>
        <div>
          <h1 className="text-2xl font-black">{displayName}</h1>
          <p className="text-sm text-stone-500">{displayEmail}</p>
        </div>
        {admin.role === "ADMIN" && <Badge green>ADMIN</Badge>}
      </div>
      {admin.role === "ADMIN" && (
        <section className="mt-7 rounded-3xl bg-slate-900 p-5 text-white shadow-float">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            Administration
          </p>
          <h2 className="mt-1 text-xl font-black">Platform controls</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setPage("service-providers")}
              className="rounded-2xl bg-white/10 p-4 text-left transition hover:bg-white/20"
            >
              <span className="text-2xl">◉</span>
              <p className="mt-2 font-bold">Service providers</p>
              <p className="mt-1 text-xs text-white/60">
                Eureka services & API tester
              </p>
            </button>
            <button
              onClick={() =>
                document
                  .getElementById("add-user")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="rounded-2xl bg-white/10 p-4 text-left transition hover:bg-white/20"
            >
              <span className="text-2xl">＋</span>
              <p className="mt-2 font-bold">Add user</p>
              <p className="mt-1 text-xs text-white/60">
                Customer or rider access
              </p>
            </button>
          </div>
        </section>
      )}
      <section className="card mt-7 divide-y divide-stone-100 overflow-hidden">
        {[
          ["⌖", "Saved addresses"],
          ["▣", "Payment methods"],
          ["♡", `Favorites${favorites.length ? ` (${favorites.length})` : ""}`],
          ["♧", "Notifications"],
          ["?", "Help & support"],
        ].map(([i, t]) => (
          <button
            onClick={() => t.startsWith("Favorites") && setPage("favorites")}
            className="flex w-full items-center gap-4 p-5 text-left hover:bg-stone-50"
            key={t}
          >
            <span className="text-xl">{i}</span>
            <span className="flex-1 font-semibold">{t}</span>
            <span>›</span>
          </button>
        ))}
      </section>
      {admin.role === "ADMIN" && (
        <form id="add-user" onSubmit={create} className="card mt-5 p-5">
          <h2 className="font-black">Add customer or rider</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              required
              className="input"
              placeholder="Full name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />
            <input
              required
              type="email"
              className="input"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />
            <input
              className="input"
              placeholder="Phone"
              value={newUser.phone}
              onChange={(e) =>
                setNewUser({ ...newUser, phone: e.target.value })
              }
            />
            <select
              className="input"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option>CUSTOMER</option>
              <option>RIDER</option>
            </select>
          </div>
          <Button className="mt-4" type="submit">
            Create user
          </Button>
          {result && (
            <p className="mt-3 text-sm font-semibold text-emerald-700">
              {result}
            </p>
          )}
        </form>
      )}
      <button onClick={logout} className="mt-6 font-bold text-red-500">
        Log out
      </button>
    </div>
  );
}
function ServiceProviders({ admin, setPage }) {
  const [services, setServices] = useState([]),
    [selected, setSelected] = useState(null),
    [response, setResponse] = useState("");
  const catalog = {
    "AUTH-SERVICE": [
      ["POST", "/api/auth/login"],
      ["POST", "/api/auth/register"],
    ],
    "USER-SERVICE": [
      ["GET", "/api/users"],
      ["POST", "/api/users"],
    ],
    "RESTAURANT-SERVICE": [["GET", "/api/restaurants"]],
    "MENU-SERVICE": [["GET", "/api/menus/restaurant/1"]],
    "ORDER-SERVICE": [["GET", "/api/orders"]],
    "DELIVERY-SERVICE": [["GET", "/api/deliveries"]],
    "NOTIFICATION-SERVICE": [["GET", "/api/notifications"]],
    "SMS-SERVICE": [["GET", "/api/sms"]],
    "API-GATEWAY": [["GET", "/actuator/health"]],
  };
  const load = async () => {
    try {
      const r = await fetch(`${gateway}/eureka/apps`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${admin.token}`,
        },
      });
      const b = await r.json();
      if (!r.ok) throw Error("Eureka unavailable");
      setServices((b.applications?.application || []).map((x) => x.name));
    } catch (e) {
      setServices(Object.keys(catalog));
      setResponse("Showing known services; Eureka refresh is unavailable.");
    }
  };
  useState(() => {
    load();
  });
  const run = async ([method, path]) => {
    try {
      const r = await fetch(`${gateway}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${admin.token}`,
          "Content-Type": "application/json",
        },
        body:
          method === "POST"
            ? JSON.stringify(
                path.includes("login")
                  ? { email: "admin@example.com", password: "password123" }
                  : {
                      name: "Test Rider",
                      email: `rider${Date.now()}@example.com`,
                      role: "RIDER",
                    },
              )
            : undefined,
      });
      setResponse(`${method} ${path}\n\nHTTP ${r.status}\n${await r.text()}`);
    } catch (e) {
      setResponse(e.message);
    }
  };
  return (
    <div className="shell py-5">
      <header className="flex items-center gap-4">
        <button onClick={() => setPage("profile")} className="icon-btn">
          ←
        </button>
        <div>
          <h1 className="text-2xl font-black">Service providers</h1>
          <p className="text-sm text-stone-500">
            Eureka registry & API console
          </p>
        </div>
        <button onClick={load} className="ml-auto btn-soft">
          Refresh
        </button>
      </header>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <button
            key={s}
            onClick={() => setSelected(s)}
            className={`rounded-3xl p-5 text-left text-white shadow-float ${["bg-violet-600", "bg-sky-600", "bg-emerald-600", "bg-orange-500", "bg-rose-600"][i % 5]}`}
          >
            <p className="text-xs font-bold text-white/70">UP • EUREKA</p>
            <p className="mt-2 font-black">{s}</p>
            <p className="mt-4 text-sm">View endpoints →</p>
          </button>
        ))}
      </div>
      {response && (
        <pre className="mt-5 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs text-emerald-300">
          {response}
        </pre>
      )}
      {selected && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-stone-500">{selected}</p>
                <h2 className="text-xl font-black">Exposed endpoints</h2>
              </div>
              <button onClick={() => setSelected(null)} className="icon-btn">
                ×
              </button>
            </div>
            <div className="mt-5 space-y-2">
              {(catalog[selected] || [["GET", "/actuator/health"]]).map((e) => (
                <button
                  key={e.join()}
                  onClick={() => run(e)}
                  className="flex w-full items-center gap-3 rounded-2xl border p-4 text-left hover:bg-stone-50"
                >
                  <Badge green={e[0] === "GET"}>{e[0]}</Badge>
                  <code className="flex-1 text-sm">{e[1]}</code>
                  <span>Test →</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-stone-400">
              Click an endpoint to send an authenticated request and inspect its
              headers/body response below.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
function Empty({ title, text, action, button }) {
  return (
    <div className="grid min-h-64 place-items-center text-center">
      <div>
        <p className="text-6xl">🍽️</p>
        <h2 className="mt-4 text-xl font-black">{title}</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-stone-500">{text}</p>
        {action && (
          <Button className="mt-5" onClick={action}>
            {button}
          </Button>
        )}
      </div>
    </div>
  );
}
function App() {
  const [auth, setAuth] = useState(() =>
      JSON.parse(sessionStorage.getItem("biteAuth") || "null"),
    ),
    [page, setPage] = useState("home"),
    [restaurant, setRestaurant] = useState(restaurants[0]),
    [cart, setCart] = useState([]),
    [favorites, setFavorites] = useState([]),
    [toast, setToast] = useState(""),
    [order, setOrder] = useState({ id: "FD-10248" });
  const [authScreen, setAuthScreen] = useState("login");
  const [authLoading, setAuthLoading] = useState(Boolean(auth));
  useEffect(() => {
    if (!auth?.token) { setAuthLoading(false); return; }
    const controller = new AbortController();
    fetch(`${gateway}/api/auth/me`, { headers: { Authorization: `Bearer ${auth.token}` }, signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Session expired");
        const user = await response.json();
        const restored = { ...auth, email: user.email, role: user.role, userId: user.userId };
        sessionStorage.setItem("biteAuth", JSON.stringify(restored));
        setAuth(restored);
      })
      .catch(error => {
        if (error.name !== "AbortError") { sessionStorage.removeItem("biteAuth"); setAuth(null); }
      })
      .finally(() => setAuthLoading(false));
    return () => controller.abort();
  }, []);
  const tell = (x) => {
    setToast(x);
    setTimeout(() => setToast(""), 2600);
  };
  const add = (item) => {
    setCart((c) => {
      const hit = c.find((x) => x.id === item.id);
      return hit
        ? c.map((x) =>
            x.id === item.id
              ? { ...x, quantity: x.quantity + item.quantity }
              : x,
          )
        : [...c, { ...item, quantity: item.quantity || 1 }];
    });
    tell(`${item.name} added to cart`);
  };
  const changeQty = (id, d) =>
    setCart((c) =>
      c.flatMap((x) =>
        x.id === id && x.quantity + d < 1
          ? []
          : x.id === id
            ? [{ ...x, quantity: x.quantity + d }]
            : [x],
      ),
    );
  const open = (r) => {
    setRestaurant(r);
    setPage("restaurant");
  };
  const complete = () => {
    setOrder({ id: `FD-${Math.floor(10000 + Math.random() * 89999)}` });
    setCart([]);
    setPage("success");
    tell("Order placed successfully!");
  };
  const toggle = (id) => {
    setFavorites((f) =>
      f.includes(id) ? f.filter((x) => x !== id) : [...f, id],
    );
    tell(
      favorites.includes(id)
        ? "Removed from favourites"
        : "Added to favourites",
    );
  };
  if (authLoading) return <main className="grid min-h-screen place-items-center bg-[#f8f7f5]"><p className="font-bold text-stone-500">Restoring your session…</p></main>;
  if (!auth)
    return (
      <>
        {authScreen === "signup" ? <Signup onBack={() => setAuthScreen("login")} toast={tell} /> : authScreen === "forgot" ? <ForgotPassword onBack={() => setAuthScreen("login")} /> : <Login
          toast={tell}
          onSignup={() => setAuthScreen("signup")}
          onForgot={() => setAuthScreen("forgot")}
          onLogin={(data) => {
            const a = {
              token: data.accessToken,
              role: data.role,
              email: data.email,
              name: data.name,
            };
            if (data.remember) sessionStorage.setItem("biteAuth", JSON.stringify(a));
            else sessionStorage.removeItem("biteAuth");
            setAuth(a);
          }}
        />}
        <Toast message={toast} />
      </>
    );
  let view =
    {
      home: (
        <Home
          setPage={setPage}
          openRestaurant={open}
          favorites={favorites}
          toggleFavorite={toggle}
        />
      ),
      search: (
        <Home
          setPage={setPage}
          openRestaurant={open}
          favorites={favorites}
          toggleFavorite={toggle}
        />
      ),
      restaurant: (
        <Restaurant
          restaurant={restaurant}
          add={add}
          cart={cart}
          setPage={setPage}
        />
      ),
      cart: (
        <Cart
          cart={cart}
          changeQty={changeQty}
          remove={(id) => setCart((c) => c.filter((x) => x.id !== id))}
          setPage={setPage}
        />
      ),
      checkout: <Checkout cart={cart} setPage={setPage} complete={complete} />,
      success: <Success setPage={setPage} order={order} />,
      tracking: <Tracking setPage={setPage} />,
      orders: <Orders setPage={setPage} />,
      details: <Details setPage={setPage} />,
      favorites: favorites.length ? (
        <div className="shell py-5">
          <h1 className="text-3xl font-black">Favourites</h1>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {restaurants
              .filter((r) => favorites.includes(r.id))
              .map((r) => (
                <RestaurantCard
                  key={r.id}
                  restaurant={r}
                  onOpen={() => open(r)}
                  favorite
                  toggleFavorite={toggle}
                />
              ))}
          </div>
        </div>
      ) : (
        <div className="shell">
          <Empty
            title="No favourites yet"
            text="Tap the heart on a restaurant to save it here."
            action={() => setPage("home")}
            button="Explore restaurants"
          />
        </div>
      ),
      profile: (
        <Profile
          admin={auth}
          favorites={favorites}
          setPage={setPage}
          logout={() => {
            sessionStorage.removeItem("biteAuth");
            setAuth(null);
          }}
        />
      ),
    }[page] || null;
  return (
    <main className="page">
      {view}
      {![
        "restaurant",
        "cart",
        "checkout",
        "success",
        "tracking",
        "details",
      ].includes(page) && (
        <BottomNav
          page={page}
          setPage={setPage}
          cartCount={cart.reduce((n, x) => n + x.quantity, 0)}
        />
      )}
      <Toast message={toast} />
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
