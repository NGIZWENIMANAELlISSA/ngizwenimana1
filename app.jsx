
import React, { useState, useEffect } from "react";

const initialAds = [
  {
    id: 1,
    title: "Toyota RAV4 for Sale",
    category: "Vehicles",
    price: "18,000,000 RWF",
    location: "Kigali",
    phone: "0788000000",
    description: "Toyota RAV4 in good condition.",
    status: "approved"
  },
  {
    id: 2,
    title: "House for Rent",
    category: "Real Estate",
    price: "250,000 RWF/month",
    location: "Kicukiro",
    phone: "0788111111",
    description: "Modern house with three bedrooms.",
    status: "approved"
  },
  {
    id: 3,
    title: "Laptop HP EliteBook",
    category: "Electronics",
    price: "450,000 RWF",
    location: "Remera",
    phone: "0788222222",
    description: "HP laptop in good working condition.",
    status: "approved"
  }
];

const translations = {
  en: {
    home: "Home",
    all: "All Advertisements",
    post: "Post Advertisement",
    login: "Login",
    register: "Register",
    search: "Search advertisements...",
    categories: "Categories",
    latest: "Latest Advertisements",
    location: "Location",
    price: "Price",
    phone: "Phone",
    details: "View Details",
    admin: "Admin Dashboard",
    logout: "Logout",
    title: "Title",
    description: "Description",
    category: "Category",
    submit: "Publish Advertisement",
    welcome: "Welcome to ERIC IREMBO",
    slogan: "Find what you need. Advertise what you offer.",
    noAds: "No advertisements found.",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    approve: "Approve",
    reject: "Reject",
    delete: "Delete",
    email: "Email",
    password: "Password",
    name: "Full Name"
  },
  rw: {
    home: "Ahabanza",
    all: "Amatangazo yose",
    post: "Tanga itangazo",
    login: "Injira",
    register: "Iyandikishe",
    search: "Shakisha amatangazo...",
    categories: "Ibyiciro",
    latest: "Amatangazo mashya",
    location: "Aho biherereye",
    price: "Igiciro",
    phone: "Telefone",
    details: "Reba birambuye",
    admin: "Ubuyobozi",
    logout: "Sohoka",
    title: "Umutwe w'itangazo",
    description: "Ibisobanuro",
    category: "Icyiciro",
    submit: "Ohereza itangazo",
    welcome: "Murakaza neza kuri ERIC IREMBO",
    slogan: "Shaka ibyo ukeneye. Menyekanisha ibyo utanga.",
    noAds: "Nta matangazo abonetse.",
    pending: "Ategereje",
    approved: "Yemejwe",
    rejected: "Yanzwe",
    approve: "Emeza",
    reject: "Anga",
    delete: "Siba",
    email: "Imeyili",
    password: "Ijambo ry'ibanga",
    name: "Amazina"
  }
};

const categories = [
  "Vehicles",
  "Real Estate",
  "Electronics",
  "Jobs",
  "Education",
  "Services",
  "Agriculture",
  "Other"
];

export default function App() {
  const [language, setLanguage] = useState("en");
  const [ads, setAds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ericAds")) || initialAds;
    } catch {
      return initialAds;
    }
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ericUser")) || null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("home");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedAd, setSelectedAd] = useState(null);

  const [form, setForm] = useState({
    title: "",
    category: "Vehicles",
    price: "",
    location: "",
    phone: "",
    description: ""
  });

  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: ""
  });

  const t = translations[language];

  useEffect(() => {
    localStorage.setItem("ericAds", JSON.stringify(ads));
  }, [ads]);

  useEffect(() => {
    localStorage.setItem("ericUser", JSON.stringify(user));
  }, [user]);

  const visibleAds = ads.filter(ad => {
    const matchesSearch =
      ad.title.toLowerCase().includes(search.toLowerCase()) ||
      ad.description.toLowerCase().includes(search.toLowerCase()) ||
      ad.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      ad.category === selectedCategory;

    return (
      ad.status === "approved" &&
      matchesSearch &&
      matchesCategory
    );
  });

  function handlePost(e) {
    e.preventDefault();

    if (!user) {
      alert("Please login first.");
      setPage("login");
      return;
    }

    const newAd = {
      ...form,
      id: Date.now(),
      status: "pending",
      owner: user.email
    };

    setAds(previous => [newAd, ...previous]);

    setForm({
      title: "",
      category: "Vehicles",
      price: "",
      location: "",
      phone: "",
      description: ""
    });

    alert("Advertisement submitted for admin approval.");
    setPage("home");
  }

  function handleRegister(e) {
    e.preventDefault();

    if (!auth.name || !auth.email || !auth.password) {
      alert("Please fill all fields.");
      return;
    }

    const newUser = {
      name: auth.name,
      email: auth.email,
      role: "user"
    };

    setUser(newUser);
    setPage("home");
  }

  function handleLogin(e) {
    e.preventDefault();

    if (
      auth.email === "admin@ericirembo.rw" &&
      auth.password === "Admin123!"
    ) {
      setUser({
        name: "Administrator",
        email: auth.email,
        role: "admin"
      });
      setPage("admin");
      return;
    }

    const newUser = {
      name: auth.email.split("@")[0],
      email: auth.email,
      role: "user"
    };

    setUser(newUser);
    setPage("home");
  }

  function updateStatus(id, status) {
    setAds(previous =>
      previous.map(ad =>
        ad.id === id ? { ...ad, status } : ad
      )
    );
  }

  function deleteAd(id) {
    if (window.confirm("Delete this advertisement?")) {
      setAds(previous => previous.filter(ad => ad.id !== id));
    }
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("ericUser");
    setPage("home");
  }

  function goTo(nextPage) {
    setPage(nextPage);
    setSelectedAd(null);
  }

  return (
    <div className="app">

      <header className="navbar">
        <div className="logo" onClick={() => goTo("home")}>
          ERIC <span>IREMBO</span>
        </div>

        <nav>
          <button onClick={() => goTo("home")}>{t.home}</button>
          <button onClick={() => goTo("home")}>{t.all}</button>

          {user && (
            <button onClick={() => goTo("post")}>
              {t.post}
            </button>
          )}

          {user?.role === "admin" && (
            <button onClick={() => goTo("admin")}>
              {t.admin}
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
          >
            <option value="en">English</option>
            <option value="rw">Kinyarwanda</option>
          </select>

          {user ? (
            <>
              <span className="username">
                {user.name}
              </span>
              <button className="login-btn" onClick={logout}>
                {t.logout}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => goTo("login")}>
                {t.login}
              </button>
              <button
                className="login-btn"
                onClick={() => goTo("register")}
              >
                {t.register}
              </button>
            </>
          )}
        </div>
      </header>

      {page === "home" && (
        <>
          <section className="hero">
            <h1>{t.welcome}</h1>
            <p>{t.slogan}</p>

            <div className="search-box">
              <input
                type="text"
                placeholder={t.search}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button>Search</button>
            </div>
          </section>

          <main className="container">

            <h2>{t.categories}</h2>

            <div className="categories">
              <button
                className={selectedCategory === "All" ? "active" : ""}
                onClick={() => setSelectedCategory("All")}
              >
                All
              </button>

              {categories.map(category => (
                <button
                  key={category}
                  className={
                    selectedCategory === category ? "active" : ""
                  }
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <h2>{t.latest}</h2>

            <div className="ads-grid">
              {visibleAds.length === 0 ? (
                <p>{t.noAds}</p>
              ) : (
                visibleAds.map(ad => (
                  <div className="ad-card" key={ad.id}>
                    <div className="ad-image">
                      <span>{ad.category}</span>
                    </div>

                    <div className="ad-content">
                      <h3>{ad.title}</h3>
                      <p>{ad.description}</p>

                      <strong>{ad.price}</strong>

                      <p>📍 {ad.location}</p>

                      <button
                        className="details-btn"
                        onClick={() => {
                          setSelectedAd(ad);
                          setPage("details");
                        }}
                      >
                        {t.details}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </main>
        </>
      )}

      {page === "details" && selectedAd && (
        <main className="container details-page">
          <button onClick={() => goTo("home")}>← Back</button>
          <h1>{selectedAd.title}</h1>
          <p>{selectedAd.description}</p>
          <h2>{selectedAd.price}</h2>
          <p>📍 {selectedAd.location}</p>
          <p>📞 {selectedAd.phone}</p>
        </main>
      )}

      {page === "post" && (
        <main className="form-container">
          <h1>{t.post}</h1>

          <form onSubmit={handlePost}>
            <label>{t.title}</label>
            <input
              required
              value={form.title}
              onChange={e =>
                setForm({ ...form, title: e.target.value })
              }
            />

            <label>{t.category}</label>
            <select
              value={form.category}
              onChange={e =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {categories.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <label>{t.price}</label>
            <input
              required
              value={form.price}
              onChange={e =>
                setForm({ ...form, price: e.target.value })
              }
            />

            <label>{t.location}</label>
            <input
              required
              value={form.location}
              onChange={e =>
                setForm({ ...form, location: e.target.value })
              }
            />

            <label>{t.phone}</label>
            <input
              required
              value={form.phone}
              onChange={e =>
                setForm({ ...form, phone: e.target.value })
              }
            />

            <label>{t.description}</label>
            <textarea
              required
              value={form.description}
              onChange={e =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <button type="submit">{t.submit}</button>
          </form>
        </main>
      )}

      {(page === "login" || page === "register") && (
        <main className="form-container">
          <h1>
            {page === "login" ? t.login : t.register}
          </h1>

          <form
            onSubmit={
              page === "login" ? handleLogin : handleRegister
            }
          >
            {page === "register" && (
              <>
                <label>{t.name}</label>
                <input
                  required
                  value={auth.name}
                  onChange={e =>
                    setAuth({ ...auth, name: e.target.value })
                  }
                />
              </>
            )}

            <label>{t.email}</label>
            <input
              type="email"
              required
              value={auth.email}
              onChange={e =>
                setAuth({ ...auth, email: e.target.value })
              }
            />

            <label>{t.password}</label>
            <input
              type="password"
              required
              value={auth.password}
              onChange={e =>
                setAuth({ ...auth, password: e.target.value })
              }
            />

            <button type="submit">
              {page === "login" ? t.login : t.register}
            </button>
          </form>

          <p>
            {page === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              className="text-btn"
              onClick={() =>
                goTo(page === "login" ? "register" : "login")
              }
            >
              {page === "login" ? t.register : t.login}
            </button>
          </p>
        </main>
      )}

      {page === "admin" && user?.role === "admin" && (
        <main className="container admin-page">
          <h1>{t.admin}</h1>

          <div className="admin-stats">
            <div>
              <h2>{ads.length}</h2>
              <p>All advertisements</p>
            </div>
            <div>
              <h2>
                {ads.filter(a => a.status === "pending").length}
              </h2>
              <p>{t.pending}</p>
            </div>
            <div>
              <h2>
                {ads.filter(a => a.status === "approved").length}
              </h2>
              <p>{t.approved}</p>
            </div>
          </div>

          <h2>Manage Advertisements</h2>

          <div className="admin-table">
            {ads.map(ad => (
              <div className="admin-row" key={ad.id}>
                <div>
                  <strong>{ad.title}</strong>
                  <p>{ad.category} | {ad.location}</p>
                  <small>Status: {ad.status}</small>
                </div>

                <div className="admin-actions">
                  <button
                    className="approve-btn"
                    onClick={() =>
                      updateStatus(ad.id, "approved")
                    }
                  >
                    {t.approve}
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() =>
                      updateStatus(ad.id, "rejected")
                    }
                  >
                    {t.reject}
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteAd(ad.id)}
                  >
                    {t.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      <footer>
        <h2>ERIC IREMBO</h2>
        <p>
          Find what you need. Advertise what you offer.
        </p>
        <p>© {new Date().getFullYear()} ERIC IREMBO. All rights reserved.</p>
      </footer>

    </div>
  );
}
