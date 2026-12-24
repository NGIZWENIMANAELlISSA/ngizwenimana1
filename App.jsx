
import React, { useEffect, useState } from "react";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEFAULT_SERVICES = [
  { id: 1, name: "Birth Certificate", rw: "Icyemezo cy'amavuko", description: "Apply for a birth certificate.", icon: "👶" },
  { id: 2, name: "Marriage Certificate", rw: "Icyemezo cy'ishyingirwa", description: "Marriage registration and certificates.", icon: "💍" },
  { id: 3, name: "National ID", rw: "Indangamuntu", description: "National identity card services.", icon: "🪪" },
  { id: 4, name: "Criminal Record Certificate", rw: "Icyemezo cy'uko umuntu atakatiwe", description: "Request a criminal record certificate.", icon: "📄" },
  { id: 5, name: "Land Services", rw: "Serivisi z'ubutaka", description: "Land registration and information.", icon: "🏡" },
  { id: 6, name: "Driving Licence", rw: "Uruhushya rwo gutwara ibinyabiziga", description: "Driving licence services.", icon: "🚗" },
  { id: 7, name: "Passport", rw: "Pasiporo", description: "Passport application services.", icon: "🛂" },
  { id: 8, name: "Business Registration", rw: "Kwiyandikisha k'ubucuruzi", description: "Register a business.", icon: "🏢" },
  { id: 9, name: "Tax Services", rw: "Serivisi z'imisoro", description: "Tax-related services.", icon: "💰" },
  { id: 10, name: "Education Services", rw: "Serivisi z'uburezi", description: "Education-related services.", icon: "🎓" },
  { id: 11, name: "Police Clearance", rw: "Icyemezo cya Polisi", description: "Police clearance services.", icon: "👮" },
  { id: 12, name: "Construction Permit", rw: "Uruhushya rwo kubaka", description: "Construction permit services.", icon: "🏗️" },
  { id: 13, name: "Certificate of Residence", rw: "Icyemezo cy'aho umuntu atuye", description: "Request proof of residence.", icon: "🏠" },
  { id: 14, name: "Death Certificate", rw: "Icyemezo cy'urupfu", description: "Death registration and certificates.", icon: "📑" },
  { id: 15, name: "Company Services", rw: "Serivisi z'ibigo", description: "Company registration and changes.", icon: "🏬" },
  { id: 16, name: "Vehicle Registration", rw: "Kwiyandikisha kw'ikinyabiziga", description: "Vehicle registration services.", icon: "🚙" },
  { id: 17, name: "Notary Services", rw: "Serivisi za noteri", description: "Notary-related services.", icon: "✍️" },
  { id: 18, name: "Health Services", rw: "Serivisi z'ubuzima", description: "Health-related public services.", icon: "🏥" },
  { id: 19, name: "Social Security", rw: "Ubwiteganyirize", description: "Social security services.", icon: "🤝" },
  { id: 20, name: "Other Government Services", rw: "Izindi serivisi za Leta", description: "Other public services.", icon: "🇷🇼" }
];

async function request(path, options = {}) {
  const token = localStorage.getItem("irembo_token");
  const headers = { ...options.headers };

  if (token) headers.Authorization = `Bearer ${token}`;

  let body = options.body;

  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
    body
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export default function App() {
  const [page, setPage] = useState("home");
  const [services] = useState(DEFAULT_SERVICES);
  const [selectedService, setSelectedService] = useState(null);
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [tracking, setTracking] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState("en");
  const [applicationFile, setApplicationFile] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    names: "",
    id: "",
    phone: "",
    email: "",
    district: "",
    sector: "",
    details: ""
  });

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const rw = language === "rw";

  const words = {
    home: rw ? "Ahabanza" : "Home",
    services: rw ? "Serivisi" : "Services",
    track: rw ? "Kurikirana" : "Track",
    about: rw ? "Abo turibo" : "About Us",
    contact: rw ? "Twandikire" : "Contact",
    login: rw ? "Kwinjira" : "Login",
    register: rw ? "Kwiyandikisha" : "Register",
    explore: rw ? "Reba serivisi" : "Explore Services",
    welcome: rw ? "Murakaza neza kuri ERIC IREMBO" : "Welcome to ERIC IREMBO",
    subtitle: rw ? "Serivisi za Leta mu buryo bworoshye kandi bwihuse." : "Government Services Made Simple.",
    apply: rw ? "Saba serivisi" : "Apply Now",
    search: rw ? "Shakisha serivisi..." : "Search services...",
    fullName: rw ? "Amazina yose" : "Full Names",
    nationalId: rw ? "Indangamuntu" : "National ID",
    phone: rw ? "Telefoni" : "Phone Number",
    email: rw ? "Imeyili" : "Email",
    district: rw ? "Akarere" : "District",
    sector: rw ? "Umurenge" : "Sector",
    details: rw ? "Andi makuru" : "Additional Details",
    submit: rw ? "Ohereza ubusabe" : "Submit Application",
    dashboard: rw ? "Konti yanjye" : "Dashboard",
    logout: rw ? "Gusohoka" : "Logout"
  };

  function go(nextPage) {
    setMessage("");
    setPage(nextPage);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    const token = localStorage.getItem("irembo_token");

    if (token) {
      request("/auth/me")
        .then(data => setUser(data.user || data))
        .catch(() => localStorage.removeItem("irembo_token"));
    }
  }, []);

  async function loadApplications() {
    try {
      const data = await request("/applications/mine");
      setApplications(
        Array.isArray(data) ? data : data.applications || []
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  function startApplication(service) {
    setSelectedService(service);
    setForm({
      names: user?.name || "",
      id: "",
      phone: "",
      email: user?.email || "",
      district: "",
      sector: "",
      details: ""
    });
    setApplicationFile(null);
    go("apply");
  }

  async function submitApplication(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      data.append("service_id", selectedService.id);

      if (applicationFile) {
        data.append("document", applicationFile);
      }

      const response = await request("/applications", {
        method: "POST",
        body: data
      });

      setTracking(response.reference || "");
      setMessage(
        `${response.message || "Application submitted successfully!"} Reference: ${response.reference || ""}`
      );
      go("success");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitAuth(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      if (authMode === "register") {
        await request("/auth/register", {
          method: "POST",
          body: authForm
        });
      }

      const data = await request("/auth/login", {
        method: "POST",
        body: {
          email: authForm.email,
          password: authForm.password
        }
      });

      localStorage.setItem("irembo_token", data.token);
      setUser(data.user);
      setMessage("Login successful!");
      go("dashboard");
      loadApplications();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function trackApplication(e) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    setMessage("");

    try {
      const data = await request(
        `/applications/track/${encodeURIComponent(tracking)}`
      );
      setResult(data.application || data);
    } catch (error) {
      setMessage(error.message);
      setResult(false);
    } finally {
      setBusy(false);
    }
  }

  async function submitContact(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const data = await request("/contact", {
        method: "POST",
        body: contactForm
      });

      setMessage(data.message || "Message sent successfully!");
      setContactForm({
        name: "",
        email: "",
        subject: "",
        message: ""
      });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("irembo_token");
    setUser(null);
    setApplications([]);
    go("home");
  }

  const filteredServices = services.filter(service =>
    `${service.name} ${service.rw} ${service.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <style>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #f4f7f6;
          color: #24352e;
        }
        button, input, textarea { font: inherit; }
        button { cursor: pointer; }
        .top {
          background: white;
          padding: 15px 5%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          box-shadow: 0 2px 8px #0001;
        }
        .logo {
          color: #087b45;
          font-size: 25px;
          font-weight: bold;
        }
        nav { display: flex; gap: 5px; flex-wrap: wrap; }
        nav button {
          background: transparent;
          border: 0;
          padding: 10px;
          color: #26384a;
        }
        nav button:hover { color: #07834a; }
        .hero {
          background: linear-gradient(120deg,#087b45,#064c31);
          color: white;
          padding: 85px 7%;
          text-align: center;
        }
        .hero h1 { font-size: 42px; margin: 0 0 15px; }
        .hero p { font-size: 19px; }
        .page { padding: 45px 7%; min-height: 430px; }
        .center { text-align: center; }
        .muted { color: #697789; }
        .btn {
          background: #087b45;
          color: white;
          border: 0;
          padding: 12px 22px;
          border-radius: 6px;
          margin: 5px;
        }
        .btn:hover { background: #056237; }
        .btn:disabled { opacity: .6; cursor: not-allowed; }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(230px,1fr));
          gap: 20px;
          margin-top: 25px;
        }
        .box, .service, .application {
          background: white;
          padding: 22px;
          border-radius: 10px;
          box-shadow: 0 2px 12px #0000000d;
          margin-bottom: 18px;
        }
        .service { transition: .2s; }
        .service:hover { transform: translateY(-4px); }
        .service h3 { color: #087b45; }
        .service-icon { font-size: 32px; }
        label {
          display: block;
          text-align: left;
          margin: 14px 0;
          font-weight: 600;
        }
        input, textarea {
          display: block;
          width: 100%;
          padding: 12px;
          border: 1px solid #ccd4dc;
          border-radius: 6px;
          margin-top: 7px;
        }
        textarea { min-height: 100px; }
        .full { width: 100%; }
        .notice {
          background: #e9f6ee;
          color: #075b39;
          padding: 15px;
          border-radius: 7px;
          margin: 15px 0;
          overflow-wrap: anywhere;
        }
        .trackbox {
          max-width: 550px;
          margin: 20px auto;
          display: flex;
          gap: 8px;
        }
        .success { color: #087b45; font-size: 60px; }
        footer {
          background: #172b27;
          color: white;
          text-align: center;
          padding: 35px 15px;
        }
        footer button {
          background: none;
          color: white;
          border: none;
          padding: 10px;
        }
        .search { max-width: 600px; margin: 20px auto; }
        .language {
          border: 1px solid #087b45;
          color: #087b45;
          background: white;
          padding: 9px 13px;
          border-radius: 6px;
        }
        @media(max-width:650px) {
          .hero h1 { font-size: 30px; }
          .top { justify-content: center; }
          nav { justify-content: center; }
          .trackbox { flex-direction: column; }
        }
      `}</style>

      <header className="top">
        <div className="logo">🇷🇼 NTEZIMANA ERIC</div>

        <nav>
          <button onClick={() => go("home")}>{words.home}</button>
          <button onClick={() => go("services")}>{words.services}</button>
          <button onClick={() => go("track")}>{words.track}</button>
          <button onClick={() => go("about")}>{words.about}</button>
          <button onClick={() => go("contact")}>{words.contact}</button>

          {user ? (
            <>
              <button onClick={() => {
                go("dashboard");
                loadApplications();
              }}>{words.dashboard}</button>
              <button onClick={logout}>{words.logout}</button>
            </>
          ) : (
            <button onClick={() => go("login")}>{words.login}</button>
          )}
        </nav>

        <button
          className="language"
          onClick={() => setLanguage(rw ? "en" : "rw")}
        >
          {rw ? "English" : "Kinyarwanda"}
        </button>
      </header>

      {page === "home" && (
        <>
          <section className="hero">
            <h1>{words.welcome}</h1>
            <p>{words.subtitle}</p>
            <button className="btn" onClick={() => go("services")}>
              {words.explore}
            </button>
            <button className="btn" onClick={() => go("track")}>
              {words.track}
            </button>
          </section>

          <section className="page center">
            <h1>{rw ? "Serivisi zose ahantu hamwe" : "All Services in One Place"}</h1>
            <p className="muted">
              {rw
                ? "Saba serivisi, ohereza ibyangombwa kandi ukurikirane ubusabe bwawe."
                : "Apply for services, submit documents and track your requests online."}
            </p>
            <button className="btn" onClick={() => go("services")}>
              {words.explore}
            </button>
          </section>
        </>
      )}

      {page === "services" && (
        <section className="page">
          <h1>{words.services}</h1>
          <p className="muted">
            {rw ? "Hitamo serivisi ushaka." : "Choose the service you need."}
          </p>

          <div className="search">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={words.search}
            />
          </div>

          <div className="grid">
            {filteredServices.map(service => (
              <div className="service" key={service.id}>
                <div className="service-icon">{service.icon}</div>
                <h3>{rw ? service.rw : service.name}</h3>
                <p className="muted">{service.description}</p>
                <button className="btn" onClick={() => startApplication(service)}>
                  {words.apply}
                </button>
              </div>
            ))}
          </div>

          {filteredServices.length === 0 && (
            <p className="notice">
              {rw ? "Nta serivisi yabonetse." : "No services found."}
            </p>
          )}
        </section>
      )}

      {page === "apply" && selectedService && (
        <section className="page">
          <div className="box">
            <h1>{rw ? "Gusaba:" : "Apply for:"} {rw ? selectedService.rw : selectedService.name}</h1>
            {message && <p className="notice">{message}</p>}

            <form onSubmit={submitApplication}>
              <label>{words.fullName} *
                <input required value={form.names}
                  onChange={e => setForm({...form,names:e.target.value})} />
              </label>

              <label>{words.nationalId} *
                <input required maxLength="16" value={form.id}
                  onChange={e => setForm({...form,id:e.target.value})} />
              </label>

              <label>{words.phone} *
                <input required type="tel" value={form.phone}
                  onChange={e => setForm({...form,phone:e.target.value})}
                  placeholder="+250" />
              </label>

              <label>{words.email} *
                <input required type="email" value={form.email}
                  onChange={e => setForm({...form,email:e.target.value})} />
              </label>

              <label>{words.district} *
                <input required value={form.district}
                  onChange={e => setForm({...form,district:e.target.value})} />
              </label>

              <label>{words.sector} *
                <input required value={form.sector}
                  onChange={e => setForm({...form,sector:e.target.value})} />
              </label>

              <label>{words.details}
                <textarea value={form.details}
                  onChange={e => setForm({...form,details:e.target.value})} />
              </label>

              <label>
                {rw ? "Ongeraho inyandiko (PDF cyangwa ifoto)" : "Supporting Documents"}
                <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e => setApplicationFile(e.target.files?.[0] || null)} />
              </label>

              <label>
                <input type="checkbox" required style={{width:"auto",display:"inline"}} />
                {" "}{rw ? "Ndemeza ko amakuru ntanze ari ukuri." : "I confirm that the information is correct."}
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Submitting..." : words.submit}
              </button>
            </form>
          </div>
        </section>
      )}

      {page === "success" && (
        <section className="page center">
          <div className="success">✓</div>
          <h1>{rw ? "Ubusabe bwoherejwe!" : "Application Submitted!"}</h1>
          <p className="notice">{message}</p>
          <button className="btn" onClick={() => go("track")}>{words.track}</button>
          <button className="btn" onClick={() => go("home")}>{words.home}</button>
        </section>
      )}

      {page === "track" && (
        <section className="page center">
          <h1>{rw ? "Kurikirana ubusabe bwawe" : "Track Your Application"}</h1>
          <p className="muted">
            {rw ? "Andika nimero y'ubusabe." : "Enter your reference number."}
          </p>

          <form className="trackbox" onSubmit={trackApplication}>
            <input required placeholder="IRE-12345678"
              value={tracking}
              onChange={e => setTracking(e.target.value)} />
            <button className="btn" disabled={busy}>
              {busy ? "Checking..." : "Track"}
            </button>
          </form>

          {result && result !== false && (
            <div className="notice">
              <h3>{result.service_name || result.service || "Application"}</h3>
              <p>Reference: {result.reference}</p>
              <p>Status: {result.status}</p>
              <p>Date: {result.created_at ? new Date(result.created_at).toLocaleString() : "—"}</p>
            </div>
          )}

          {result === false && <p className="notice">{message}</p>}
        </section>
      )}

      {page === "login" && (
        <section className="page center">
          <div className="box" style={{maxWidth:450,margin:"auto"}}>
            <h1>{authMode === "login" ? words.login : words.register}</h1>
            {message && <p className="notice">{message}</p>}

            <form onSubmit={submitAuth}>
              {authMode === "register" && (
                <label>{words.fullName}
                  <input required value={authForm.name}
                    onChange={e => setAuthForm({...authForm,name:e.target.value})} />
                </label>
              )}

              <label>{words.email}
                <input required type="email" value={authForm.email}
                  onChange={e => setAuthForm({...authForm,email:e.target.value})} />
              </label>

              <label>Password
                <input required type="password" minLength="6"
                  value={authForm.password}
                  onChange={e => setAuthForm({...authForm,password:e.target.value})} />
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Please wait..." : authMode === "login" ? words.login : words.register}
              </button>
            </form>

            <p>
              {authMode === "login" ? "No account?" : "Already registered?"}
              <button className="btn" onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setMessage("");
              }}>
                {authMode === "login" ? words.register : words.login}
              </button>
            </p>
          </div>
        </section>
      )}

      {page === "dashboard" && (
        <section className="page">
          <h1>{rw ? "Murakaza neza" : "Welcome"}, {user?.name}</h1>
          <h2>{rw ? "Ubusabe bwanjye" : "My Applications"}</h2>

          {message && <p className="notice">{message}</p>}

          {applications.length === 0 ? (
            <p className="notice">
              {rw ? "Nta busabe ufite." : "No applications yet."}
            </p>
          ) : (
            applications.map((a, index) => (
              <div className="application" key={a.reference || index}>
                <h3>{a.service_name || "Application"}</h3>
                <p>Reference: {a.reference}</p>
                <p>Status: {a.status}</p>
              </div>
            ))
          )}

          <button className="btn" onClick={loadApplications}>Refresh</button>
          <button className="btn" onClick={logout}>{words.logout}</button>
        </section>
      )}

      {page === "about" && (
        <section className="page">
          <h1>{rw ? "Abo turi bo" : "About ERIC IREMBO"}</h1>
          <p>
            {rw
              ? "ERIC IREMBO ni urubuga rugamije korohereza abantu kubona serivisi hifashishijwe ikoranabuhanga."
              : "ERIC IREMBO is an online platform concept designed to make public services easier to access through technology."}
          </p>
          <h2>{rw ? "Intego yacu" : "Our Mission"}</h2>
          <p>
            {rw
              ? "Korohereza abantu kubona serivisi mu buryo bwihuse kandi bworoshye."
              : "To simplify access to services through digital technology."}
          </p>
        </section>
      )}

      {page === "contact" && (
        <section className="page">
          <div className="box" style={{maxWidth:650,margin:"auto"}}>
            <h1>{words.contact}</h1>
            {message && <p className="notice">{message}</p>}

            <form onSubmit={submitContact}>
              <label>{words.fullName}
                <input required value={contactForm.name}
                  onChange={e => setContactForm({...contactForm,name:e.target.value})} />
              </label>

              <label>{words.email}
                <input required type="email" value={contactForm.email}
                  onChange={e => setContactForm({...contactForm,email:e.target.value})} />
              </label>

              <label>Subject
                <input required value={contactForm.subject}
                  onChange={e => setContactForm({...contactForm,subject:e.target.value})} />
              </label>

              <label>Message
                <textarea required value={contactForm.message}
                  onChange={e => setContactForm({...contactForm,message:e.target.value})} />
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </section>
      )}

      <footer>
        <h2>🇷🇼 NGIZWENIMANA</h2>
        <p>{words.subtitle}</p>
        <div>
          <button onClick={() => go("home")}>{words.home}</button>
          <button onClick={() => go("services")}>{words.services}</button>
          <button onClick={() => go("about")}>{words.about}</button>
          <button onClick={() => go("contact")}>{words.contact}</button>
        </div>
        <p>© 2026 NGIZWENIMANA. Educational project.</p>
      </footer>
    </div>
  );
}
