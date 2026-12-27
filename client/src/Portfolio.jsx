import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);

  const [menuOpen, setMenuOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [formState, setFormState] = useState({
    loading: false,
    message: "",
    error: false
  });

  const [showLogo, setShowLogo] = useState(false);
  const [showAdminWarning, setShowAdminWarning] = useState(false);

  // Load Projects, Skills and Education
  useEffect(() => {
    const loadPortfolioData = async () => {
      // Load Projects
      try {
        const response = await fetch(`${API}/api/projects`);

        if (!response.ok) {
          throw new Error("Could not load projects");
        }

        const data = await response.json();

        setProjects(
          Array.isArray(data) ? data : data.projects || []
        );
      } catch {
        setProjects([
          {
            _id: "smart-kisan",
            title: "Smart Kisan",
            category: "MOBILE + AI",
            description:
              "An agriculture-focused application concept bringing together farming tools such as crop support, weather information and AI-assisted crop disease detection.",
            technologies: [
              "React Native",
              "Node.js",
              "Python",
              "AI/ML"
            ],
            status: "In development",
            accent: "green"
          },
          {
            _id: "smartvision",
            title: "SmartVision",
            category: "APPLICATION",
            description:
              "A mobile application project focused on building a clean, accessible user experience.",
            technologies: [
              "Expo",
              "React Native",
              "JavaScript"
            ],
            status: "In development",
            accent: "blue"
          }
        ]);
      }

      // Load Skills
      try {
        const response = await fetch(`${API}/api/skills`);

        if (!response.ok) {
          throw new Error("Could not load skills");
        }

        const data = await response.json();

        setSkills(
          Array.isArray(data) ? data : data.skills || []
        );
      } catch (error) {
        console.error("Skills loading error:", error);
        setSkills([]);
      }

      // Load Education
      try {
        const response = await fetch(`${API}/api/education`);

        if (!response.ok) {
          throw new Error("Could not load education");
        }

        const data = await response.json();

        setEducation(
          Array.isArray(data)
            ? data
            : data.education || []
        );
      } catch (error) {
        console.error("Education loading error:", error);
        setEducation([]);
      }
    };

    loadPortfolioData();
  }, []);

  // Contact Form Field Update
  const updateField = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  // Submit Contact Form
  async function submitContact(event) {
    event.preventDefault();

    setFormState({
      loading: true,
      message: "",
      error: false
    });

    try {
      const response = await fetch(`${API}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message could not be sent.");
      }

      setForm({
        name: "",
        email: "",
        message: ""
      });

      setFormState({
        loading: false,
        message: data.message,
        error: false
      });

    } catch (error) {
      setFormState({
        loading: false,
        message: `${error.message} Check that the backend and MongoDB are running.`,
        error: true
      });
    }
  }

  // Login Button
  const handleLoginClick = () => {
    setMenuOpen(false);
    setShowAdminWarning(true);
  };

  // Open Admin Login
  const goToAdminLogin = () => {
    setShowAdminWarning(false);
    navigate("/admin/login");
  };

  return (
    <>
      {/* HEADER */}
      <header className="header">
        <nav className="nav container">

          {/* LOGO */}
          <div className="brand">
            <img
              src="/rka-logo.png"
              alt="Rohit Kumar Ambedkar Logo"
              onClick={() => setShowLogo(true)}
            />
          </div>

          {/* NAVIGATION MENU */}
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <div className={`nav-links ${menuOpen ? "open" : ""}`}>
            {[
              "about",
              "skills",
              "projects",
              "education",
              "contact"
            ].map((item) => (
              <a
                key={item}
                href={`#${item}`}
                onClick={() => setMenuOpen(false)}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </a>
            ))}

            <button
              className="nav-login-btn"
              onClick={handleLoginClick}
            >
              Login
            </button>
          </div>
        </nav>
      </header>

      {/* LOGO POPUP */}
      {showLogo && (
        <div
          className="logo-modal"
          onClick={() => setShowLogo(false)}
        >
          <div
            className="logo-popup-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="logo-close"
              onClick={() => setShowLogo(false)}
            >
              ×
            </button>

            <img
              src="/rka-logo.png"
              alt="RKA Full Logo"
            />
          </div>
        </div>
      )}

      {/* ADMIN WARNING POPUP */}
      {showAdminWarning && (
        <div
          className="admin-warning-overlay"
          onClick={() => setShowAdminWarning(false)}
        >
          <div
            className="admin-warning-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="warning-icon">⚠️</div>

            <h2>Admin Access Only</h2>

            <p>
              यह Login केवल Admin के लिए है।
              सामान्य Users बिना Login किए हमारा
              Portfolio देख सकते हैं।
            </p>

            <div className="warning-actions">
              <button
                className="warning-cancel"
                onClick={() => setShowAdminWarning(false)}
              >
                Cancel
              </button>

              <button
                className="warning-confirm"
                onClick={goToAdminLogin}
              >
                Admin Login →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main>

        {/* HERO SECTION */}
        <section className="hero container" id="home">
          <div className="hero-copy">
            <p className="eyebrow">
              <i /> COMPUTER SCIENCE STUDENT
            </p>

            <h1>
              Hi, I'm <span>Rohit Kumar<br className="desktop-break" /> Ambedkar.</span>
            </h1>

            <h2>I build useful digital experiences.</h2>

            <p className="intro">
              I’m a final-year B.Tech Computer Science student
              interested in software development, mobile apps
              and practical AI-powered solutions.
            </p>

            <div className="hero-actions">
              <a className="button primary" href="#projects">
                Explore my work <b>↗</b>
              </a>

              <a className="button secondary" href="#contact">
                Get in touch
              </a>
            </div>

            <div className="quick-facts">
              <span>📍 India</span>
              <span>🎓 B.Tech — Computer Science</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orb one" />
            <div className="orb two" />

            <div className="profile-card">
              <div className="profile-top">
                <span />
                <span />
                <span />
                <small>DEVELOPER PROFILE</small>
              </div>

              <div className="avatar">RK</div>

              <h3>Rohit Kumar<br />Ambedkar</h3>

              <p>Learning · Building · Improving</p>

              <div className="card-tags">
                <span>Web</span>
                <span>Mobile</span>
                <span>AI/ML</span>
              </div>

              <div className="card-footer">
                PORTFOLIO 2026 <b>✳</b>
              </div>
            </div>

            <div className="floating-chip chip-one">
              💡 Problem solver
            </div>

            <div className="floating-chip chip-two">
              🚀 Always learning
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="section container" id="about">
          <div className="section-heading">
            <p className="eyebrow">A LITTLE ABOUT ME</p>
            <h2>
              Curious mind. <span>Practical builder.</span>
            </h2>
          </div>

          <div className="about-grid">
            <p className="about-lead">
              I enjoy turning ideas into working projects
              and learning technologies by building real applications.
            </p>

            <div className="about-detail">
              <p>
               I’m a Computer Science Engineering student and passionate developer who loves turning ideas into practical digital solutions.

I enjoy building real-world projects using modern technologies, exploring Artificial Intelligence, and continuously improving my development skills.

My goal is to create meaningful applications that solve problems, deliver value, and make technology useful for everyone.
              </p>

              <p className="muted">
                I’m open to learning opportunities, internships
                and collaborations.
              </p>
            </div>
          </div>
        </section>
        {/* SKILLS SECTION */}
        <section className="section skills-section" id="skills">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">WHAT I WORK WITH</p>
              <h2>
                Skills & <span>technologies</span>
              </h2>
            </div>

            <div className="skills-grid">
              {skills.length > 0 ? (
                skills.map((skill) => (
                  <Skill
                    key={skill._id}
                    icon={skill.icon || "💻"}
                    title={skill.title}
                    text={`${skill.category} · ${skill.level}`}
                  />
                ))
              ) : (
                <p className="muted">
                  Skills will be displayed here once added by the admin.
                </p>
              )}
            </div>
          </div>
        </section>

       {/* PROJECTS SECTION */}
<section className="section container" id="projects">
  <div className="section-heading">
    <p className="eyebrow">SELECTED WORK</p>

    <h2>
      Projects I'm <span>building</span>
    </h2>

    <p className="section-subtitle">
      Explore my projects and the technologies I use to build them.
    </p>
  </div>

  <div className="projects-grid">
    {projects.length > 0 ? (
      projects.map((project, index) => (
        <a
          className="project-card project-card-link"
          key={project._id}
          href={project.link || "#"}
          target={project.link ? "_blank" : undefined}
          rel={project.link ? "noopener noreferrer" : undefined}
          onClick={(e) => {
            if (!project.link) e.preventDefault();
          }}
          aria-label={`Open ${project.title} GitHub repository`}
        >
          <div
            className={`project-art ${
              project.accent === "green"
                ? "agriculture-art"
                : "vision-art"
            }`}
          >
            <span className="art-symbol">
              {project.accent === "green" ? "🌱" : "◉"}
            </span>

            <span className="art-caption">
              {project.category || "PROJECT"}
            </span>
          </div>

          <div className="project-content">
            <div className="project-meta">
              <span>
                {String(index + 1).padStart(2, "0")} / {project.category || "PROJECT"}
              </span>

              <span className="project-status">
                {project.status}
              </span>
            </div>

            <h3>{project.title}</h3>

            <p>{project.description}</p>

            <div className="tag-row">
              {(project.technologies || []).map((tag, tagIndex) => (
                <span key={`${project._id}-${tagIndex}`}>
                  {tag}
                </span>
              ))}
            </div>

            <span className="text-link">
              View GitHub Repository ↗
            </span>
          </div>
        </a>
      ))
    ) : (
      <p className="muted">No projects available yet.</p>
    )}
  </div>
</section>

        {/* EDUCATION SECTION */}
        <section className="section education-section" id="education">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">MY JOURNEY</p>
              <h2>
                Education & <span>growth</span>
              </h2>
            </div>

            <div className="timeline">
              {education.length > 0 ? (
                education.map((item) => (
                  <div className="timeline-item" key={item._id}>
                    <div className="timeline-mark" />

                    <div>
                      <p className="timeline-date">
                        {item.startYear || " "} 
                        {item.endYear ? `— ${item.endYear}` : ""}
                      </p>

                      <h3>{item.degree}</h3>

                      <p className="timeline-place">
                        {item.field}
                      </p>

                      <p className="timeline-place">
                        {item.institution}
                      </p>

                      {item.university && (
                        <p className="muted">
                          {item.university}
                        </p>
                      )}

                      {item.description && (
                        <p className="muted">
                          {item.description}
                        </p>
                      )}

                      <span className="project-status">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="timeline-item">
                  <div className="timeline-mark" />

                  <div>
                    <p className="timeline-date">EDUCATION</p>
                    <h3>Education details coming soon</h3>
                    <p className="muted">
                      Education records added by the admin will appear here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
        {/* CONTACT SECTION */}
        <section className="contact-section" id="contact">
          <div className="container contact-layout">
            <div className="contact-copy">
              <p className="eyebrow">
                HAVE AN IDEA OR OPPORTUNITY?
              </p>

              <h2>
                Let's build something<br />
                <span>meaningful together.</span>
              </h2>

              <p>
                Send me a message about internships,
                collaborations or technology.
              </p>

              <div className="social-links">
                <a
                  href="https://github.com/Rohit-Ambedkar"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub ↗
                </a>

                <a
                  href="https://www.linkedin.com/feed/foryou/"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <form className="contact-form" onSubmit={submitContact}>
              <label>
                Your name
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Enter your name"
                  required
                  maxLength="80"
                />
              </label>

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  required
                  maxLength="120"
                />
              </label>

              <label>
                Message
                <textarea
                  name="message"
                  value={form.message}
                  onChange={updateField}
                  placeholder="Write your message..."
                  required
                  maxLength="2000"
                  rows="4"
                />
              </label>

              <button
                className="button primary submit"
                disabled={formState.loading}
              >
                {formState.loading ? "Sending..." : "Send message ↗"}
              </button>

              {formState.message && (
                <p
                  className={`form-message ${
                    formState.error ? "error" : ""
                  }`}
                  role="status"
                >
                  {formState.message}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-inner">
          <a className="brand" href="#home">
            RKA<span>.</span>
          </a>

          <p>Designed & built by Rohit Kumar Ambedkar</p>

          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

// Skill Component
function Skill({ icon, title, text }) {
  return (
    <article className="skill-card">
      <div className="skill-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

export default App;