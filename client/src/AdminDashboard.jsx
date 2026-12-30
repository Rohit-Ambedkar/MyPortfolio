import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
   LineChart,
   Line,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,

} from "recharts";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyProject = {
  title: "",
  category: "",
  description: "",
  technologies: "",
  status: "In development",
  accent: "blue",
  link: "",
};

const emptySkill = {
  title: "",
  category: "Programming",
  level: "Intermediate",
  icon: "💻",
};

const emptyEducation = {
  degree: "",
  institution: "",
  university: "",
  field: "",
  startYear: "",
  endYear: "",
  status: "Completed",
  description: "",
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);

  const [visitorData,setVisitorData] = useState({
    totalVisitors:0,
    todayVisitors:0,
    weeklyVisitors:0,
    monthlyVisitors:0,
    deviceStates:[],
    recentVisitors:[],
    dailyStats:[],

  })

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [projectForm, setProjectForm] = useState(emptyProject);
  const [skillForm, setSkillForm] = useState(emptySkill);
  const [educationForm, setEducationForm] = useState(emptyEducation);

  const [editingSkill, setEditingSkill] = useState(null);
  const [editingEducation, setEditingEducation] = useState(null);

  const [replyDrafts, setReplyDrafts] = useState({});
  const [sendingReply, setSendingReply] = useState(null);

  const token = localStorage.getItem("adminToken");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const handleError = (message) => {
    setError(message);
    setSuccess("");
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  // Load all dashboard data
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        projectRes,
        contactRes,
        skillRes,
        educationRes,
        visitorRes,
      ] = await Promise.all([
        fetch(`${API}/api/projects`),
        fetch(`${API}/api/contact`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${API}/api/skills`),
        fetch(`${API}/api/education`),
        fetch(`${API}/api/visitors/analytics`,
          {
            headers:{
              Authorization: `Bearer ${token}`,
            },
    })
      ]);

      if (
        projectRes.status === 401 ||
        contactRes.status === 401 ||
        visitorRes.status === 401
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/admin/login");
        return;
      }

      if (
        !projectRes.ok ||
        !contactRes.ok ||
        !skillRes.ok ||
        !educationRes.ok
      ) {
        throw new Error("Dashboard data load nahi ho paya.");
      }

      const [
        projectData,
        contactData,
        skillData,
        educationData,
        visitorData,
      ] = await Promise.all([
        projectRes.json(),
        contactRes.json(),
        skillRes.json(),
        educationRes.json(),
        visitorRes.json(),
      ]);

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : projectData.projects || []
      );

      setContacts(
        Array.isArray(contactData)
          ? contactData
          : contactData.contacts || []
      );

      setSkills(
        Array.isArray(skillData)
          ? skillData
          : skillData.skills || []
      );

      setEducation(
        Array.isArray(educationData)
          ? educationData
          : educationData.education || []
      );

      setVisitorData(visitorData);

    } catch (err) {
      handleError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    loadData();
  }, []);

  // Generic form handler
  const handleChange = (e, setter) => {
    const { name, value } = e.target;

    setter((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add Project
  const addProject = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API}/api/projects`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...projectForm,
          technologies: projectForm.technologies
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Project add nahi hua."
        );
      }

      setProjectForm(emptyProject);

      await loadData();

      showSuccess("Project successfully added!");

    } catch (err) {
      handleError(err.message);
    }
  };

  // Delete Project
  const deleteProject = async (id) => {
    if (
      !window.confirm(
        "Kya aap is project ko delete karna chahte hain?"
      )
    ) return;

    try {
      const response = await fetch(
        `${API}/api/projects/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Project delete nahi hua."
        );
      }

      await loadData();

      showSuccess("Project deleted successfully.");

    } catch (err) {
      handleError(err.message);
    }
  };
  // Add or Update Skill
  const saveSkill = async (e) => {
    e.preventDefault();

    try {
      const isEditing = Boolean(editingSkill);

      const response = await fetch(
        isEditing
          ? `${API}/api/skills/${editingSkill}`
          : `${API}/api/skills`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(skillForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Skill save nahi hui.");
      }

      setSkillForm(emptySkill);
      setEditingSkill(null);

      await loadData();

      showSuccess(
        isEditing
          ? "Skill successfully updated!"
          : "New skill successfully added!"
      );

    } catch (err) {
      handleError(err.message);
    }
  };

  // Edit Skill
  const editSkill = (skill) => {
    setEditingSkill(skill._id);

    setSkillForm({
      title: skill.title || "",
      category: skill.category || "Programming",
      level: skill.level || "Intermediate",
      icon: skill.icon || "💻",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Skill
  const deleteSkill = async (id) => {
    if (!window.confirm("Kya aap is skill ko delete karna chahte hain?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/skills/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Skill delete nahi hui.");
      }

      await loadData();
      showSuccess("Skill deleted successfully!");

    } catch (err) {
      handleError(err.message);
    }
  };

  // Add or Update Education
  const saveEducation = async (e) => {
    e.preventDefault();

    try {
      const isEditing = Boolean(editingEducation);

      const response = await fetch(
        isEditing
          ? `${API}/api/education/${editingEducation}`
          : `${API}/api/education`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(educationForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Education save nahi hui.");
      }

      setEducationForm(emptyEducation);
      setEditingEducation(null);

      await loadData();

      showSuccess(
        isEditing
          ? "Education successfully updated!"
          : "Education successfully added!"
      );

    } catch (err) {
      handleError(err.message);
    }
  };

  // Edit Education
  const editEducation = (item) => {
    setEditingEducation(item._id);

    setEducationForm({
      degree: item.degree || "",
      institution: item.institution || "",
      university: item.university || "",
      field: item.field || "",
      startYear: item.startYear || "",
      endYear: item.endYear || "",
      status: item.status || "Completed",
      description: item.description || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Education
  const deleteEducation = async (id) => {
    if (!window.confirm("Kya aap ye education record delete karna chahte hain?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/education/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Education delete nahi hui.");
      }

      await loadData();
      showSuccess("Education deleted successfully!");

    } catch (err) {
      handleError(err.message);
    }
  };

  // Delete Contact Message
  const deleteContact = async (id) => {
    if (!window.confirm("Kya aap ye message delete karna chahte hain?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/contact/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message delete nahi hua.");
      }

      await loadData();
      showSuccess("Message deleted successfully!");

    } catch (err) {
      handleError(err.message);
    }
  };

  const sendReply = async (id) => {
  const reply = replyDrafts[id]?.trim();

  if (!reply) {
    handleError("Please write a reply first.");
    return;
  }

  try {
    setSendingReply(id);

    const response = await fetch(`${API}/api/contact/${id}/reply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reply }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Reply send nahi hua.");
    }

    setReplyDrafts((prev) => ({
      ...prev,
      [id]: "",
    }));

    await loadData();
    showSuccess("Reply sent successfully!");

  } catch (err) {
    handleError(err.message);
  } finally {
    setSendingReply(null);
  }
};

  // Admin Logout
  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-loading">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage your portfolio website</p>
        </div>

        <div className="admin-header-actions">
          <button
            className="admin-secondary-btn"
            onClick={() => navigate("/")}
          >
            View Portfolio
          </button>

          <button
            className="admin-logout-btn"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      {error && (
        <div className="admin-alert admin-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-alert admin-success">
          {success}
        </div>
      )}

      <section className="admin-stats">
        <div className="admin-stat-card">
          <h3>{projects.length}</h3>
          <p>Total Projects</p>
        </div>

        <div className="admin-stat-card">
          <h3>{skills.length}</h3>
          <p>Total Skills</p>
        </div>

        <div className="admin-stat-card">
          <h3>{education.length}</h3>
          <p>Education Records</p>
        </div>

        <div className="admin-stat-card">
          <h3>{contacts.length}</h3>
          <p>Contact Messages</p>
        </div>
      </section>


      {/* Visitor Analytics */}
<section className="admin-section">
  <div className="admin-section-header"
  style={{
    display:"flex",
    justifyContent:"space-between",
    alignItems:"center",
    width:"100%",
  }}>
    <h2>📊 Visitor Analytics</h2>


<button
  onClick={loadData}
  title="Refresh"
  aria-label="Refresh"
  style={{
    background: "#2563eb",
    color: "white",
    width: "42px",
    height: "42px",
    border: "none",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "24px",
    marginLeft: "auto",
  }}
>
  ⟳
</button>
</div>

{/* Export Visitor History */}
<button
  onClick={async () => {
    try {
      const response = await fetch(
        `${API}/api/visitors/history`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Export failed");
      }

      const visitors = result.visitors || [];

      if (visitors.length === 0) {
        alert("Export karne ke liye koi visitor history nahi hai.");
        return;
      }

      const headers = [
        "Session ID",
        "Page",
        "Device",
        "Browser",
        "Operating System",
        "Referrer",
        "Visit Time",
      ];

      const rows = visitors.map((visitor) => [
        visitor.sessionId,
        visitor.page,
        visitor.device,
        visitor.browser,
        visitor.operatingSystem,
        visitor.referrer,
        new Date(visitor.visitedAt).toLocaleString(),
      ]);

      const escapeCSV = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

      const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) => row.map(escapeCSV).join(",")),
      ].join("\r\n");

      const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "visitor-history.csv";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      alert("Visitor History CSV download ho gayi!");
    } catch (error) {
      console.error("CSV Export Error:", error);
      alert(error.message || "CSV download nahi ho payi.");
    }
  }}
  style={{
    background: "#16a34a",
    color: "#ffffff",
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginRight: "10px",
  }}
>
  📥 Export Visitor History
</button>


    {/* History delete button */}
<button
  onClick={async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete all visitor history?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API}/api/visitors/history`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      alert("Visitor history deleted successfully!");

      await loadData();
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to delete visitor history");
    }
  }}
  style={{
    background: "#dc2626",
    color: "#ffffff",
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "10px",
  }}
>
  🗑️ Delete Visitor History
</button>



  {/* </div> */}

  <div className="admin-stats">
    <div className="admin-stat-card">
      <h3>Total Visits</h3>
      <p>{visitorData.totalVisitors}</p>
    </div>

    <div className="admin-stat-card">
      <h3>Today's Visits</h3>
      <p>{visitorData.todayVisitors}</p>
    </div>

    <div className="admin-stat-card">
      <h3>Weekly Visits</h3>
      <p>{visitorData.weeklyVisitors}</p>
    </div>

    <div className="admin-stat-card">
      <h3>Monthly Visits</h3>
      <p>{visitorData.monthlyVisitors}</p>
    </div>
  </div>



{/* Daily Visitors Graph */}
<div
  className="admin-section"
  style={{
    marginTop: "25px",
    padding: "20px",
    background: "rgba(255,255,255,0.06)",
    borderRadius: "15px",
  }}
>
  <h2 style={{ marginBottom: "20px" }}>
    📈 Daily Visitors (Last 7 Days)
  </h2>

  <div style={{ width: "100%", height: "300px" }}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={Array.from({ length: 7 }, (_, index) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - index));

          const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
          ].join("-");

          const found = visitorData.dailyStats?.find(
            (item) => item._id === dateKey
          );

          return {
            date: date.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
            }),
            visits: found ? found.count : 0,
          };
        })}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#64748b" />

        <XAxis dataKey="date" stroke="#ffffff" />

        <YAxis
          stroke="#ffffff"
          allowDecimals={false}
        />

        <Tooltip />

        <Line
          type="monotone"
          dataKey="visits"
          stroke="#38bdf8"
          strokeWidth={3}
          dot={{ r: 5 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>


  <h3>Device Statistics</h3>

  {visitorData.deviceStats.length === 0 ? (
    <p>No device data available yet.</p>
  ) : (
    <div>
      {visitorData.deviceStats.map((device, index) => (
        <p key={index}>
          {device._id}: <strong>{device.count}</strong> visits
        </p>
      ))}
    </div>
  )}

  <h3>Recent Visitor History</h3>

  {visitorData.recentVisitors.length === 0 ? (
    <p>No visitors recorded yet.</p>
  ) : (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "15px",
        }}
      >
        <thead>
          <tr>
            <th style={{ padding: "10px" }}>Page</th>
            <th style={{ padding: "10px" }}>Device</th>
            <th style={{ padding: "10px" }}>Browser</th>
            <th style={{ padding: "10px" }}>Operating System</th>
            <th style={{ padding: "10px" }}>Referrer</th>
            <th style={{ padding: "10px" }}>Visit Time</th>
          </tr>
        </thead>

        <tbody>
          {visitorData.recentVisitors.map((visitor) => (
            <tr key={visitor._id}>
              <td style={{ padding: "10px" }}>
                {visitor.page}
              </td>

              <td style={{ padding: "10px" }}>
                {visitor.device}
              </td>

              <td style={{ padding: "10px" }}>
                {visitor.browser}
              </td>

              <td style={{ padding: "10px" }}>
                {visitor.operatingSystem}
              </td>

              <td style={{ padding: "10px" }}>
                {visitor.referrer}
              </td>

              <td style={{ padding: "10px" }}>
                {new Date(visitor.visitedAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>

      {/* Add Project */}
      <section className="admin-section">
        <h2>Add New Project</h2>

        <form className="admin-form" onSubmit={addProject}>
          <input
            name="title"
            placeholder="Project Title"
            value={projectForm.title}
            onChange={(e) => handleChange(e, setProjectForm)}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={projectForm.category}
            onChange={(e) => handleChange(e, setProjectForm)}
            required
          />

          <textarea
            name="description"
            placeholder="Project Description"
            value={projectForm.description}
            onChange={(e) => handleChange(e, setProjectForm)}
            required
          />

          <input
            name="technologies"
            placeholder="Technologies (React, Node.js, MongoDB)"
            value={projectForm.technologies}
            onChange={(e) => handleChange(e, setProjectForm)}
          />

          <input
            name="status"
            placeholder="Project Status"
            value={projectForm.status}
            onChange={(e) => handleChange(e, setProjectForm)}
          />

          <input
            name="accent"
            placeholder="Accent Color"
            value={projectForm.accent}
            onChange={(e) => handleChange(e, setProjectForm)}
          />

          <input
            name="link"
            placeholder="Project Link (optional)"
            value={projectForm.link}
            onChange={(e) => handleChange(e, setProjectForm)}
          />

          <button type="submit" className="admin-primary-btn">
            Add Project
          </button>
        </form>
      </section>

      {/* Manage Projects */}
      <section className="admin-section">
        <h2>Manage Projects</h2>

        <div className="admin-item-list">
          {projects.length === 0 ? (
            <p>No projects available.</p>
          ) : (
            projects.map((project) => (
              <div className="admin-item" key={project._id}>
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.category}</p>
                  <small>{project.status}</small>
                </div>

                <button
                  className="admin-delete-btn"
                  onClick={() => deleteProject(project._id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </section>
      {/* Manage Skills */}
      <section className="admin-section">
        <h2>{editingSkill ? "Update Skill" : "Add New Skill"}</h2>

        <form className="admin-form" onSubmit={saveSkill}>
          <input
            name="title"
            placeholder="Skill Name (e.g. React.js)"
            value={skillForm.title}
            onChange={(e) => handleChange(e, setSkillForm)}
            required
          />

          <select
            name="category"
            value={skillForm.category}
            onChange={(e) => handleChange(e, setSkillForm)}
          >
            <option>Programming</option>
            <option>Frontend</option>
            <option>Backend</option>
            <option>Database</option>
            <option>Mobile Development</option>
            <option>AI / ML</option>
            <option>Tools</option>
            <option>Other</option>
          </select>

          <select
            name="level"
            value={skillForm.level}
            onChange={(e) => handleChange(e, setSkillForm)}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
            <option>Expert</option>
          </select>

          <input
            name="icon"
            placeholder="Skill Icon (e.g. 💻)"
            value={skillForm.icon}
            onChange={(e) => handleChange(e, setSkillForm)}
          />

          <button type="submit" className="admin-primary-btn">
            {editingSkill ? "Update Skill" : "Add Skill"}
          </button>

          {editingSkill && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={() => {
                setEditingSkill(null);
                setSkillForm(emptySkill);
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <h2 className="admin-subheading">Manage Skills</h2>

        <div className="admin-item-list">
          {skills.length === 0 ? (
            <p>No skills available.</p>
          ) : (
            skills.map((skill) => (
              <div className="admin-item" key={skill._id}>
                <div>
                  <h3>{skill.icon} {skill.title}</h3>
                  <p>{skill.category} · {skill.level}</p>
                </div>

                <div className="admin-item-actions">
                  <button
                    className="admin-edit-btn"
                    onClick={() => editSkill(skill)}
                  >
                    Edit
                  </button>

                  <button
                    className="admin-delete-btn"
                    onClick={() => deleteSkill(skill._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Manage Education */}
      <section className="admin-section">
        <h2>
          {editingEducation ? "Update Education" : "Add Education"}
        </h2>

        <form className="admin-form" onSubmit={saveEducation}>
          <input
            name="degree"
            placeholder="Degree (e.g. B.Tech)"
            value={educationForm.degree}
            onChange={(e) => handleChange(e, setEducationForm)}
            required
          />

          <input
            name="institution"
            placeholder="College / Institution"
            value={educationForm.institution}
            onChange={(e) => handleChange(e, setEducationForm)}
            required
          />

          <input
            name="university"
            placeholder="University"
            value={educationForm.university}
            onChange={(e) => handleChange(e, setEducationForm)}
          />

          <input
            name="field"
            placeholder="Branch / Field (e.g. Computer Science)"
            value={educationForm.field}
            onChange={(e) => handleChange(e, setEducationForm)}
          />

          <input
            name="startYear"
            placeholder="Start Year (e.g. 2022)"
            value={educationForm.startYear}
            onChange={(e) => handleChange(e, setEducationForm)}
          />

          <input
            name="endYear"
            placeholder="End Year (e.g. 2026)"
            value={educationForm.endYear}
            onChange={(e) => handleChange(e, setEducationForm)}
          />

          <select
            name="status"
            value={educationForm.status}
            onChange={(e) => handleChange(e, setEducationForm)}
          >
            <option>Completed</option>
            <option>Currently Pursuing</option>
            <option>Upcoming</option>
          </select>

          <textarea
            name="description"
            placeholder="Education Description (optional)"
            value={educationForm.description}
            onChange={(e) => handleChange(e, setEducationForm)}
          />

          <button type="submit" className="admin-primary-btn">
            {editingEducation ? "Update Education" : "Add Education"}
          </button>

          {editingEducation && (
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={() => {
                setEditingEducation(null);
                setEducationForm(emptyEducation);
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        <h2 className="admin-subheading">Manage Education</h2>

        <div className="admin-item-list">
          {education.length === 0 ? (
            <p>No education records available.</p>
          ) : (
            education.map((item) => (
              <div className="admin-item" key={item._id}>
                <div>
                  <h3>{item.degree}</h3>
                  <p>{item.institution}</p>
                  <small>
                    {item.startYear} - {item.endYear} · {item.status}
                  </small>
                </div>

                <div className="admin-item-actions">
                  <button
                    className="admin-edit-btn"
                    onClick={() => editEducation(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="admin-delete-btn"
                    onClick={() => deleteEducation(item._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Contact Messages */}
<section className="admin-section">
  <h2>Contact Messages</h2>

  <div className="admin-item-list">
    {contacts.length === 0 ? (
      <p>No contact messages available.</p>
    ) : (
      contacts.map((contact) => (
        <div className="admin-item" key={contact._id}>
          <div className="contact-message-details">
            <h3>{contact.name}</h3>

            <p>
              <strong>Email:</strong> {contact.email}
            </p>

            <p>
              <strong>Message:</strong> {contact.message}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {contact.replyStatus === "replied"
                ? "✅ Replied"
                : "⏳ Pending"}
            </p>

            {contact.reply && (
              <div className="admin-reply-preview">
                <strong>Your Reply:</strong>
                <p>{contact.reply}</p>
              </div>
            )}

            {contact.replyStatus !== "replied" && (
              <div className="admin-reply-form">
                <textarea
                  placeholder="Write your reply here..."
                  value={replyDrafts[contact._id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [contact._id]: e.target.value,
                    }))
                  }
                  rows={4}
                />

                <button
                  className="admin-save-btn"
                  onClick={() => sendReply(contact._id)}
                  disabled={sendingReply === contact._id}
                >
                  {sendingReply === contact._id
                    ? "Sending..."
                    : "Send Reply"}
                </button>
              </div>
            )}
          </div>

          <button
            className="admin-delete-btn"
            onClick={() => deleteContact(contact._id)}
          >
            Delete
          </button>
        </div>
      ))
    )}
  </div>
</section>

      <footer className="admin-footer">
        <p>© {new Date().getFullYear()} Rohit Kumar Ambedkar | Admin Panel</p>
      </footer>

    </div>
  );
}