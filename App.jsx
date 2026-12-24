const API = "http://localhost:5000/api";
const API = "http://localhost:5000/api";
import React, { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("irembo_token");
  const headers = { ...options.headers };

  if (token) headers.Authorization = `Bearer ${token}`;

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export default function App() {
  const [page, setPage] = useState("home");
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [tracking, setTracking] = useState("");
  const [result, setResult] = useState(null);
  const [applicationFile, setApplicationFile] = useState(null);
  const [authMode, setAuthMode] = useState("login");

  const emptyForm = {
    names: "",
    id: "",
    phone: "",
    email: "",
    district: "",
    sector: "",
    details: ""
  };

  const [form, setForm] = useState(emptyForm);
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

  const go = (name) => {
    setMessage("");
    setPage(name);
  };

  useEffect(() => {
    loadServices();

    const token = localStorage.getItem("irembo_token");

    if (token) {
      request("/auth/me")
        .then(data => setUser(data.user || data))
        .catch(() => {
          localStorage.removeItem("irembo_token");
        });
    }
  }, []);

  async function loadServices() {
    try {
      const data = await request("/services");
      setServices(Array.isArray(data) ? data : data.services || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitApplication(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const data = new FormData();

      data.append("names", form.names);
      data.append("id", form.id);
      data.append("phone", form.phone);
      data.append("email", form.email);
      data.append("district", form.district);
      data.append("sector", form.sector);
      data.append("details", form.details);
      data.append("service_id", selectedService.id);

      if (applicationFile) {
        data.append("document", applicationFile);
      }

      const response = await request("/applications", {
        method: "POST",
        body: data
      });

      setMessage(
        `${response.message || "Application submitted successfully!"} Reference: ${response.reference}`
      );

      setTracking(response.reference || "");
      setForm(emptyForm);
      setApplicationFile(null);
      setPage("success");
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
      setResult(false);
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
      setPage("dashboard");
      setMessage("Login successful!");
      loadApplications();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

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

  function logout() {
    localStorage.removeItem("irembo_token");
    setUser(null);
    setApplications([]);
    setPage("home");
    setMessage("You have logged out.");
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

  function startApplication(service) {
    setSelectedService(service);
    setPage("apply");
    setMessage("");
  }

  return (
    <div className="app">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Arial, sans-serif; background: #f5f7fa; color: #202b3c; }
        button, input, textarea { font: inherit; }
        button { cursor: pointer; }
        .top { background: white; padding: 15px 6%; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; box-shadow: 0 2px 8px #0001; }
        .logo { color: #087b45; font-size: 25px; font-weight: bold; }
        nav { display: flex; gap: 10px; flex-wrap: wrap; }
        nav button, .links button { background: none; border: none; padding: 9px; color: #26384a; }
        nav button:hover, .links button:hover { color: #07834a; }
        .hero { background: linear-gradient(120deg,#087b45,#075b39); color: white; padding: 85px 7%; text-align: center; }
        .hero h1 { font-size: 42px; margin: 0 0 15px; }
        .hero p { font-size: 18px; }
        .page { padding: 45px 7%; min-height: 400px; }
        .center { text-align: center; }
        .muted { color: #697789; }
        .btn { background: #087b45; color: white; border: 0; padding: 12px 22px; border-radius: 6px; margin: 5px; }
        .btn:hover { background: #056237; }
        .btn:disabled { opacity: .6; cursor: not-allowed; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(230px,1fr)); gap: 20px; }
        .box, .service, .application { background: white; padding: 22px; border-radius: 10px; box-shadow: 0 2px 12px #0000000d; margin-bottom: 18px; }
        .service h3 { color: #087b45; }
        label { display: block; text-align: left; margin: 14px 0; font-weight: 600; }
        input, textarea { display: block; width: 100%; padding: 12px; border: 1px solid #ccd4dc; border-radius: 6px; margin-top: 7px; }
        textarea { min-height: 100px; }
        .full { width: 100%; }
        .notice { background: #e9f6ee; color: #075b39; padding: 15px; border-radius: 7px; margin: 15px 0; }
        .trackbox { max-width: 550px; margin: 20px auto; display: flex; gap: 8px; }
        .trackbox input { flex: 1; }
        .success { color: #087b45; font-size: 60px; }
        footer { background: #172b27; color: white; text-align: center; padding: 35px 15px; }
        footer .links button { color: white; }
        .check { display: flex; align-items: center; gap: 10px; }
        .check input { width: auto; }
        @media(max-width:650px) {
          .hero h1 { font-size: 30px; }
          .top { justify-content: center; }
          .trackbox { flex-direction: column; }
        }
      `}</style>

      <header className="top">
        <div className="logo">🇷🇼 IREMBO</div>

        <nav>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("services")}>Services</button>
          <button onClick={() => go("track")}>Track</button>
          <button onClick={() => go("about")}>About Us</button>
          <button onClick={() => go("contact")}>Contact</button>
      <button onClick={() => setPage("register")}>
  Register
</button>

<button onClick={() => setPage("login")}>
  Login
</button>
          {user ? (
            <>
              <button onClick={() => { go("dashboard"); loadApplications(); }}>Dashboard</button>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <button onClick={() => go("login")}>Login</button>
          )}
        </nav>
      </header>

      {page === "home" && (
        <>
          <section className="hero">
            <h1>Welcome to Irembo Online Services</h1>
            <p>Government Services Made Simple.</p>
            <button className="btn" onClick={() => go("services")}>
              Explore Services
            </button>
            <button className="btn" onClick={() => go("track")}>
              Track Request
            </button>
          </section>

          <section className="page center">
            <h1>Access Government Services Online</h1>
            <p className="muted">
              Apply for services, submit documents and track your requests online.
            </p>
            <button className="btn" onClick={() => go("services")}>
              View All Services
            </button>
          </section>
        </>
      )}

      {page === "services" && (
        <section className="page">
          <h1>Our Services</h1>
          <p className="muted">Choose a service to submit your application.</p>

          {message && <p className="notice">{message}</p>}

          <div className="grid">
            {services.map(service => (
              <div className="service" key={service.id}>
                <h3>{service.icon || "🇷🇼"} {service.name}</h3>
                <p>{service.description || service.rw}</p>
                <button className="btn" onClick={() => startApplication(service)}>
                  Apply Now
                </button>
              </div>
            ))}
          </div>

          {services.length === 0 && (
            <p className="notice">No services found. Check your backend API.</p>
          )}
        </section>
      )}

      {page === "apply" && selectedService && (
        <section className="page">
          <div className="box">
            <h1>Apply for {selectedService.name}</h1>
            <p className="muted">Fill in your information below.</p>

            {message && <p className="notice">{message}</p>}

            <form onSubmit={submitApplication}>
              <label>Full Names *
                <input required value={form.names} onChange={e => setForm({...form,names:e.target.value})} placeholder="Enter full names"/>
              </label>

              <label>National ID *
                <input required maxLength="16" value={form.id} onChange={e => setForm({...form,id:e.target.value})} placeholder="National ID"/>
              </label>

              <label>Phone Number *
                <input required type="tel" value={form.phone} onChange={e => setForm({...form,phone:e.target.value})} placeholder="+250"/>
              </label>

              <label>Email *
                <input required type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="Email address"/>
              </label>

              <label>District *
                <input required value={form.district} onChange={e => setForm({...form,district:e.target.value})}/>
              </label>

              <label>Sector *
                <input required value={form.sector} onChange={e => setForm({...form,sector:e.target.value})}/>
              </label>

              <label>Additional Details
                <textarea value={form.details} onChange={e => setForm({...form,details:e.target.value})}/>
              </label>

              <label>Supporting Documents
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setApplicationFile(e.target.files?.[0] || null)}/>
              </label>

              <label className="check">
                <input type="checkbox" required/> I confirm that the information is correct.
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>
        </section>
      )}

      {page === "success" && (
        <section className="page center">
          <div className="success">✓</div>
          <h1>Application Submitted!</h1>
          <p className="notice">{message}</p>
          <button className="btn" onClick={() => go("track")}>Track Request</button>
          <button className="btn" onClick={() => go("home")}>Home</button>
        </section>
      )}

      {page === "track" && (
        <section className="page center">
          <h1>Track Your Application</h1>
          <p className="muted">Enter your reference number.</p>

          <form className="trackbox" onSubmit={trackApplication}>
            <input placeholder="IRE-12345678" value={tracking} onChange={e => setTracking(e.target.value)} required/>
            <button className="btn" disabled={busy}>{busy ? "Checking..." : "Track"}</button>
          </form>

          {result && result !== false && (
            <div className="notice">
              <h3>{result.service_name || result.service || "Application"}</h3>
              Reference: {result.reference}<br/>
              Status: {result.status}<br/>
              Date: {result.created_at ? new Date(result.created_at).toLocaleString() : "—"}
            </div>
          )}

          {result === false && <p className="notice">{message}</p>}
        </section>
      )}

      {page === "login" && (
        <section className="page center">
          <div className="box" style={{maxWidth:450,margin:"auto"}}>
            <h1>{authMode === "login" ? "Login to Irembo" : "Create Account"}</h1>

            {message && <p className="notice">{message}</p>}

            <form onSubmit={submitAuth}>
              {authMode === "register" && (
                <label>Full Name
                  <input required value={authForm.name} onChange={e => setAuthForm({...authForm,name:e.target.value})}/>
                </label>
              )}

              <label>Email
                <input required type="email" value={authForm.email} onChange={e => setAuthForm({...authForm,email:e.target.value})}/>
              </label>

              <label>Password
                <input required type="password" minLength="6" value={authForm.password} onChange={e => setAuthForm({...authForm,password:e.target.value})}/>
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Please wait..." : authMode === "login" ? "Login" : "Register"}
              </button>
            </form>

            <p>
              {authMode === "login" ? "Do not have an account?" : "Already have an account?"}
              <button className="btn" onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setMessage("");
              }}>
                {authMode === "login" ? "Register" : "Login"}
              </button>
            </p>
          </div>
        </section>
      )}

      {page === "dashboard" && (
        <section className="page">
          <h1>Welcome, {user?.name}</h1>
          <h2>My Applications</h2>

          {applications.length === 0 ? (
            <p className="notice">No applications yet.</p>
          ) : (
            applications.map(a => (
              <div className="application" key={a.reference}>
                <h3>{a.service_name || "Application"}</h3>
                <p>Reference: {a.reference}</p>
                <p>Status: {a.status}</p>
              </div>
            ))
          )}

          <button className="btn" onClick={loadApplications}>Refresh</button>
          <button className="btn" onClick={logout}>Logout</button>
        </section>
      )}

      {page === "about" && (
        <section className="page">
          <h1>About Irembo</h1>
          <p>
            Irembo is a digital platform designed to make public services
            accessible to citizens online.
          </p>
          <h2>Our Mission</h2>
          <p>To simplify access to public services through digital technology.</p>
        </section>
      )}

      {page === "contact" && (
        <section className="page">
          <div className="box">
            <h1>Contact Us</h1>

            <form onSubmit={submitContact}>
              <label>Full Name
                <input required value={contactForm.name} onChange={e => setContactForm({...contactForm,name:e.target.value})}/>
              </label>

              <label>Email
                <input required type="email" value={contactForm.email} onChange={e => setContactForm({...contactForm,email:e.target.value})}/>
              </label>

              <label>Subject
                <input required value={contactForm.subject} onChange={e => setContactForm({...contactForm,subject:e.target.value})}/>
              </label>

              <label>Message
                <textarea required value={contactForm.message} onChange={e => setContactForm({...contactForm,message:e.target.value})}/>
              </label>

              <button className="btn full" disabled={busy}>
                {busy ? "Sending..." : "Send Message"}
              </button>
            </form>

            {message && <p className="notice">{message}</p>}
          </div>
        </section>
      )}

      <footer>
        <h2>🇷🇼 IREMBO</h2>
        <p>Government Services Made Simple.</p>
        <div className="links">
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("services")}>Services</button>
          <button onClick={() => go("about")}>About</button>
          <button onClick={() => go("contact")}>Contact</button>
        </div>
        <p>Call Center: 0787236241</p>
        <small>© 2026 Irembo NGIZWENIMANA. Educational project.</small>
      </footer>
    </div>
  );
}
