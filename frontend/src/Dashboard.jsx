import { useEffect, useState } from "react";
import {
  Users, BarChart2, LogOut, Sun, Moon, Plus, X, Search,
  Filter, Trash2, ChevronDown, Globe, Mail, Share2,
  Bookmark, Tag, Clock, Calendar, AlertCircle, CheckCircle,
  Circle, AlertTriangle, FileText, Save
} from "lucide-react";

function Dashboard({ onLogout }) {
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", message: "", source: "website" });
  const [errors, setErrors] = useState({});
  const [darkMode, setDarkMode] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [notes, setNotes] = useState({});
  const [followupDates, setFollowupDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("leads");
  const [expandedLead, setExpandedLead] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchLeads(); }, []);

  function fetchLeads() {
    setLoading(true);
    fetch("http://localhost:5000/leads")
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        const initialNotes = {};
        const initialDates = {};
        data.forEach(lead => {
          initialNotes[lead.id] = lead.notes || "";
          initialDates[lead.id] = lead.followup_date ? lead.followup_date.split("T")[0] : "";
        });
        setNotes(initialNotes);
        setFollowupDates(initialDates);
        setLoading(false);
      });
  }

  function validate() {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email";
    if (!form.message.trim()) newErrors.message = "Message is required";
    return newErrors;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    fetch("http://localhost:5000/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(() => {
      setForm({ name: "", email: "", message: "", source: "website" });
      setErrors({});
      setShowForm(false);
      fetchLeads();
    });
  }

  function updateStatus(id, status) {
    fetch(`http://localhost:5000/leads/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(() => fetchLeads());
  }

  function saveNotes(id) {
    fetch(`http://localhost:5000/leads/${id}/notes`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notes[id] }),
    }).then(() => fetchLeads());
  }

  function saveFollowup(id, date) {
    fetch(`http://localhost:5000/leads/${id}/followup`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followup_date: date || null }),
    }).then(() => fetchLeads());
  }

  function deleteLead(id) {
    if (!window.confirm("Delete this lead?")) return;
    fetch(`http://localhost:5000/leads/${id}`, { method: "DELETE" })
      .then(() => { setExpandedLead(null); fetchLeads(); });
  }

  function getInitials(name) {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  }

  function getAvatarColor(name) {
    const colors = [
      "bg-indigo-500", "bg-purple-500", "bg-pink-500",
      "bg-blue-500", "bg-teal-500", "bg-orange-500"
    ];
    return colors[name.charCodeAt(0) % colors.length];
  }

  function timeAgo(dateStr) {
    const diff = Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24));
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return `${diff}d ago`;
  }

  function followupStatus(dateStr) {
    if (!dateStr) return null;
    const date = dateStr.split("T")[0];
    const today = new Date().toISOString().split("T")[0];
    if (date < today) return "overdue";
    if (date === today) return "today";
    return "upcoming";
  }

  const today = new Date().toISOString().split("T")[0];
  const total = leads.length;
  const countNew = leads.filter(l => l.status === "new").length;
  const countContacted = leads.filter(l => l.status === "contacted").length;
  const countConverted = leads.filter(l => l.status === "converted").length;
  const conversionRate = total > 0 ? Math.round((countConverted / total) * 100) : 0;
  const overdueCount = leads.filter(l => l.followup_date && l.followup_date.split("T")[0] < today && l.status !== "converted").length;
  const dueTodayCount = leads.filter(l => l.followup_date && l.followup_date.split("T")[0] === today).length;

  const filteredLeads = leads
    .filter(l => filterStatus === "all" ? true : l.status === filterStatus)
    .filter(l =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase())
    );

  const statusConfig = {
    new: {
      label: "New",
      class: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      dot: "bg-blue-400",
      icon: <Circle size={12} />
    },
    contacted: {
      label: "Contacted",
      class: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      dot: "bg-amber-400",
      icon: <Clock size={12} />
    },
    converted: {
      label: "Converted",
      class: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      dot: "bg-emerald-400",
      icon: <CheckCircle size={12} />
    },
  };

  const sourceConfig = {
    website: { label: "Website", icon: <Globe size={12} /> },
    referral: { label: "Referral", icon: <Share2 size={12} /> },
    social: { label: "Social", icon: <Bookmark size={12} /> },
    email: { label: "Email", icon: <Mail size={12} /> },
    other: { label: "Other", icon: <Tag size={12} /> },
  };

  const t = {
    bg: darkMode ? "bg-gray-950" : "bg-slate-50",
    sidebar: darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200",
    card: darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200",
    cardHover: darkMode ? "hover:bg-gray-800/60" : "hover:bg-slate-50",
    text: darkMode ? "text-white" : "text-gray-900",
    subtext: darkMode ? "text-gray-400" : "text-gray-500",
    input: darkMode
      ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:ring-indigo-500"
      : "bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-indigo-400",
    divider: darkMode ? "border-gray-800" : "border-gray-100",
    mutedBg: darkMode ? "bg-gray-800/60" : "bg-slate-50",
  };

  const inputClass = `w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition ${t.input}`;

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className={`min-h-screen flex font-sans ${t.bg}`}>

        {/* SIDEBAR */}
        <aside className={`w-64 flex-shrink-0 border-r ${t.sidebar} flex flex-col`}>

          {/* LOGO */}
          <div className={`px-6 py-5 border-b ${t.divider}`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Users size={16} className="text-white" />
              </div>
              <span className={`font-bold text-base ${t.text}`}>Mini CRM</span>
            </div>
          </div>

          {/* NAV */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {[
              { id: "leads", icon: <Users size={16} />, label: "Leads", badge: total },
              { id: "analytics", icon: <BarChart2 size={16} />, label: "Analytics", badge: null },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === item.id
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                    : `${t.subtext} ${t.cardHover}`
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </div>
                {item.badge !== null && (
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === item.id
                      ? "bg-white/20 text-white"
                      : darkMode ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}

            {/* PIPELINE */}
            <div className={`mt-4 pt-4 border-t ${t.divider}`}>
              <p className={`text-xs font-semibold ${t.subtext} uppercase tracking-wider px-3 mb-2`}>Pipeline</p>
              {[
                { label: "New", count: countNew, color: "text-blue-400", status: "new" },
                { label: "Contacted", count: countContacted, color: "text-amber-400", status: "contacted" },
                { label: "Converted", count: countConverted, color: "text-emerald-400", status: "converted" },
              ].map(s => (
                <button
                  key={s.label}
                  onClick={() => { setFilterStatus(s.status); setActiveTab("leads"); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition ${t.cardHover}`}
                >
                  <span className={t.subtext}>{s.label}</span>
                  <span className={`font-semibold ${s.color}`}>{s.count}</span>
                </button>
              ))}
            </div>

            {/* OVERDUE ALERT */}
            {overdueCount > 0 && (
              <div className="mx-1 mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2">
                <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-400 font-medium">
                  {overdueCount} overdue follow-up{overdueCount !== 1 ? "s" : ""}
                </p>
              </div>
            )}
          </nav>

          {/* BOTTOM */}
          <div className={`px-3 py-4 border-t ${t.divider} space-y-1`}>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${t.subtext} ${t.cardHover}`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-red-400 hover:bg-red-500/10"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main className="flex-1 overflow-auto">

          {/* TOP BAR */}
          <header className={`border-b ${t.divider} px-8 py-4 flex items-center justify-between sticky top-0 ${t.sidebar} z-10`}>
            <div>
              <h1 className={`text-lg font-semibold ${t.text}`}>
                {activeTab === "leads" ? "Leads" : "Analytics"}
              </h1>
              <p className={`text-xs ${t.subtext}`}>
                {activeTab === "leads" ? `${total} total leads` : "Overview of your pipeline"}
              </p>
            </div>
            {activeTab === "leads" && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-lg shadow-indigo-500/20"
              >
                <Plus size={16} /> Add Lead
              </button>
            )}
          </header>

          <div className="px-8 py-6">

            {/* ===== LEADS TAB ===== */}
            {activeTab === "leads" && (
              <>
                {/* WELCOME BANNER */}
                <div className={`rounded-2xl p-5 mb-6 flex items-center justify-between ${
                  darkMode ? "bg-indigo-950 border border-indigo-800/50" : "bg-indigo-50 border border-indigo-100"
                }`}>
                  <div>
                    <h2 className={`text-base font-bold ${t.text} mb-1`}>Welcome back, Admin</h2>
                    <p className={`text-sm ${t.subtext}`}>
                      {countNew > 0
                        ? <span>You have <span className="text-indigo-400 font-semibold">{countNew} new lead{countNew !== 1 ? "s" : ""}</span> to follow up on.</span>
                        : "No new leads right now."}
                      {overdueCount > 0 && <span className="text-red-400 font-semibold"> {overdueCount} overdue.</span>}
                      {dueTodayCount > 0 && <span className="text-amber-400 font-semibold"> {dueTodayCount} due today.</span>}
                    </p>
                  </div>
                  <div className="flex gap-6 text-center">
                    {[
                      { label: "New", value: countNew, color: "text-blue-400" },
                      { label: "Converted", value: countConverted, color: "text-emerald-400" },
                      { label: "Overdue", value: overdueCount, color: "text-red-400" },
                    ].map((s, i, arr) => (
                      <div key={s.label} className="flex gap-6 items-center">
                        <div>
                          <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                          <div className={`text-xs ${t.subtext} mt-0.5`}>{s.label}</div>
                        </div>
                        {i < arr.length - 1 && (
                          <div className={`w-px h-10 ${darkMode ? "bg-gray-700" : "bg-gray-200"}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ADD LEAD FORM */}
                {showForm && (
                  <div className={`border ${t.card} rounded-2xl p-6 mb-6 shadow-sm`}>
                    <div className="flex items-center justify-between mb-5">
                      <h2 className={`text-sm font-semibold ${t.text}`}>New Lead</h2>
                      <button onClick={() => setShowForm(false)} className={`${t.subtext} hover:text-red-400 transition`}>
                        <X size={18} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} className={inputClass} />
                        {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <input name="email" placeholder="Email Address" value={form.email} onChange={handleChange} className={inputClass} />
                        {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-5">
                      <div>
                        <textarea name="message" placeholder="Message..." value={form.message} onChange={handleChange} rows={3} className={inputClass} />
                        {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
                      </div>
                      <div>
                        <label className={`text-xs font-medium ${t.subtext} uppercase tracking-wider mb-1.5 block`}>Source</label>
                        <select name="source" value={form.source} onChange={handleChange} className={inputClass}>
                          <option value="website">Website</option>
                          <option value="referral">Referral</option>
                          <option value="social">Social Media</option>
                          <option value="email">Email Campaign</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setShowForm(false)} className={`px-4 py-2 rounded-xl text-sm ${t.subtext} ${t.cardHover} transition`}>Cancel</button>
                      <button onClick={handleSubmit} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition">Save Lead</button>
                    </div>
                  </div>
                )}

                {/* SEARCH + FILTER */}
                <div className="flex gap-3 mb-6">
                  <div className="relative flex-1">
                    <Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${t.subtext}`} />
                    <input
                      placeholder="Search leads..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                  <div className="relative">
                    <Filter size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${t.subtext}`} />
                    <select
                      value={filterStatus}
                      onChange={e => setFilterStatus(e.target.value)}
                      className={`${inputClass} w-44 pl-9`}
                    >
                      <option value="all">All Status</option>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                    </select>
                  </div>
                </div>

                {/* LOADING */}
                {loading && (
                  <div className="text-center py-20">
                    <p className={`text-sm ${t.subtext}`}>Loading leads...</p>
                  </div>
                )}

                {/* EMPTY STATE */}
                {!loading && filteredLeads.length === 0 && (
                  <div className="text-center py-20">
                    <Users size={40} className={`mx-auto mb-4 ${t.subtext} opacity-30`} />
                    <p className={`text-base font-medium ${t.text}`}>No leads found</p>
                    <p className={`text-sm ${t.subtext} mt-1`}>
                      {search || filterStatus !== "all" ? "Try adjusting your search or filter" : "Click Add Lead to get started"}
                    </p>
                  </div>
                )}

                {/* LEAD CARDS */}
                {!loading && filteredLeads.map((lead) => {
                  const fStatus = followupStatus(lead.followup_date);
                  return (
                    <div key={lead.id} className={`border ${t.card} rounded-2xl mb-3 overflow-hidden shadow-sm`}>

                      {/* CARD HEADER */}
                      <div
                        className={`flex items-center gap-4 px-5 py-4 cursor-pointer ${t.cardHover} transition`}
                        onClick={() => setExpandedLead(expandedLead === lead.id ? null : lead.id)}
                      >
                        {/* AVATAR */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${getAvatarColor(lead.name)}`}>
                          {getInitials(lead.name)}
                        </div>

                        {/* INFO */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm font-semibold ${t.text}`}>{lead.name}</p>
                            <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium ${statusConfig[lead.status]?.class}`}>
                              {statusConfig[lead.status]?.icon}
                              {statusConfig[lead.status]?.label}
                            </span>
                            {fStatus === "overdue" && (
                              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                                <AlertTriangle size={11} /> Overdue
                              </span>
                            )}
                            {fStatus === "today" && (
                              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                <Calendar size={11} /> Due today
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${t.subtext} mt-0.5`}>{lead.email}</p>
                        </div>

                        {/* META */}
                        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
                          <span className={`inline-flex items-center gap-1.5 text-xs ${t.subtext}`}>
                            {sourceConfig[lead.source]?.icon}
                            {sourceConfig[lead.source]?.label}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 text-xs ${t.subtext}`}>
                            <Clock size={12} />
                            {timeAgo(lead.created_at)}
                          </span>
                          {lead.followup_date && (
                            <span className={`inline-flex items-center gap-1.5 text-xs ${fStatus === "overdue" ? "text-red-400" : fStatus === "today" ? "text-amber-400" : "text-emerald-400"}`}>
                              <Calendar size={12} />
                              {new Date(lead.followup_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                            </span>
                          )}
                        </div>

                        {/* QUICK DOTS */}
                        <div className="flex gap-1.5 ml-2" onClick={e => e.stopPropagation()}>
                          {["new", "contacted", "converted"].map(s => (
                            <button
                              key={s}
                              onClick={() => updateStatus(lead.id, s)}
                              title={s}
                              className={`w-2.5 h-2.5 rounded-full transition-all ${
                                lead.status === s
                                  ? statusConfig[s].dot
                                  : darkMode ? "bg-gray-700 hover:bg-gray-500" : "bg-gray-200 hover:bg-gray-300"
                              }`}
                            />
                          ))}
                        </div>

                        <ChevronDown
                          size={16}
                          className={`${t.subtext} ml-1 transition-transform duration-200 ${expandedLead === lead.id ? "rotate-180" : ""}`}
                        />
                      </div>

                      {/* EXPANDED */}
                      {expandedLead === lead.id && (
                        <div className={`border-t ${t.divider} px-5 py-5 space-y-5`}>

                          {/* MESSAGE */}
                          <div className={`flex gap-3 p-4 rounded-xl ${t.mutedBg}`}>
                            <FileText size={15} className={`${t.subtext} flex-shrink-0 mt-0.5`} />
                            <p className={`text-sm ${t.subtext}`}>{lead.message}</p>
                          </div>

                          {/* STATUS + DELETE */}
                          <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                              {["new", "contacted", "converted"].map((s) => (
                                <button
                                  key={s}
                                  onClick={() => updateStatus(lead.id, s)}
                                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition capitalize ${
                                    lead.status === s
                                      ? statusConfig[s]?.class
                                      : darkMode ? "bg-gray-800 text-gray-400 hover:bg-gray-700" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                  }`}
                                >
                                  {statusConfig[s]?.icon} {s}
                                </button>
                              ))}
                            </div>
                            <button
                              onClick={() => deleteLead(lead.id)}
                              className="inline-flex items-center gap-2 text-xs text-red-400 border border-red-400/20 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>

                          {/* FOLLOW-UP DATE */}
                          <div>
                            <label className={`inline-flex items-center gap-2 text-xs font-semibold ${t.subtext} uppercase tracking-wider mb-2 block`}>
                              <Calendar size={13} /> Follow-up Date
                            </label>
                            <div className="flex gap-3 items-center flex-wrap">
                              <input
                                type="date"
                                value={followupDates[lead.id] || ""}
                                onChange={e => setFollowupDates({ ...followupDates, [lead.id]: e.target.value })}
                                className={`${inputClass} w-48`}
                              />
                              <button
                                onClick={() => saveFollowup(lead.id, followupDates[lead.id])}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-xl transition font-medium"
                              >
                                <Save size={13} /> Save Date
                              </button>
                              {followupDates[lead.id] && (
                                <button
                                  onClick={() => {
                                    setFollowupDates({ ...followupDates, [lead.id]: "" });
                                    saveFollowup(lead.id, "");
                                  }}
                                  className={`text-xs ${t.subtext} hover:text-red-400 transition flex items-center gap-1`}
                                >
                                  <X size={13} /> Clear
                                </button>
                              )}
                            </div>
                            {fStatus === "overdue" && (
                              <p className="inline-flex items-center gap-1.5 text-red-400 text-xs mt-2">
                                <AlertTriangle size={12} /> This follow-up is overdue
                              </p>
                            )}
                            {fStatus === "today" && (
                              <p className="inline-flex items-center gap-1.5 text-amber-400 text-xs mt-2">
                                <Calendar size={12} /> Follow-up is due today
                              </p>
                            )}
                            {fStatus === "upcoming" && (
                              <p className="inline-flex items-center gap-1.5 text-emerald-400 text-xs mt-2">
                                <CheckCircle size={12} /> Scheduled for {new Date(lead.followup_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                              </p>
                            )}
                          </div>

                          {/* NOTES */}
                          <div>
                            <label className={`inline-flex items-center gap-2 text-xs font-semibold ${t.subtext} uppercase tracking-wider mb-2 block`}>
                              <FileText size={13} /> Private Notes
                            </label>
                            <textarea
                              value={notes[lead.id] || ""}
                              onChange={e => setNotes({ ...notes, [lead.id]: e.target.value })}
                              placeholder="Add notes about this lead..."
                              rows={3}
                              className={`${inputClass} mb-3`}
                            />
                            <div className="flex justify-end">
                              <button
                                onClick={() => saveNotes(lead.id)}
                                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-xl transition font-medium"
                              >
                                <Save size={13} /> Save Notes
                              </button>
                            </div>
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {/* ===== ANALYTICS TAB ===== */}
            {activeTab === "analytics" && (
              <>
                {/* STAT CARDS */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Total Leads", value: total, color: "border-indigo-500", text: "text-indigo-400" },
                    { label: "New", value: countNew, color: "border-blue-500", text: "text-blue-400" },
                    { label: "Contacted", value: countContacted, color: "border-amber-500", text: "text-amber-400" },
                    { label: "Converted", value: countConverted, color: "border-emerald-500", text: "text-emerald-400" },
                  ].map(stat => (
                    <div key={stat.label} className={`border ${t.card} rounded-2xl p-5 border-t-4 ${stat.color}`}>
                      <div className={`text-3xl font-bold ${stat.text}`}>{stat.value}</div>
                      <div className={`text-xs font-medium ${t.subtext} mt-1`}>{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* CONVERSION RATE */}
                <div className={`border ${t.card} rounded-2xl p-6 mb-6`}>
                  <h3 className={`text-sm font-semibold ${t.text} mb-4`}>Conversion Rate</h3>
                  <div className="flex items-end gap-4 mb-3">
                    <span className="text-4xl font-bold text-indigo-400">{conversionRate}%</span>
                    <span className={`text-sm ${t.subtext} mb-1`}>{countConverted} of {total} leads converted</span>
                  </div>
                  <div className={`w-full rounded-full h-2.5 ${darkMode ? "bg-gray-800" : "bg-gray-100"}`}>
                    <div className="bg-indigo-500 h-2.5 rounded-full transition-all duration-700" style={{ width: `${conversionRate}%` }} />
                  </div>
                </div>

                {/* PIPELINE */}
                <div className={`border ${t.card} rounded-2xl p-6 mb-6`}>
                  <h3 className={`text-sm font-semibold ${t.text} mb-5`}>Pipeline Breakdown</h3>
                  {[
                    { label: "New", count: countNew, color: "bg-blue-500" },
                    { label: "Contacted", count: countContacted, color: "bg-amber-500" },
                    { label: "Converted", count: countConverted, color: "bg-emerald-500" },
                  ].map(item => (
                    <div key={item.label} className="mb-4">
                      <div className="flex justify-between mb-1.5">
                        <span className={`text-xs font-medium ${t.subtext}`}>{item.label}</span>
                        <span className={`text-xs font-semibold ${t.text}`}>{item.count}</span>
                      </div>
                      <div className={`w-full rounded-full h-2 ${darkMode ? "bg-gray-800" : "bg-gray-100"}`}>
                        <div
                          className={`${item.color} h-2 rounded-full transition-all duration-700`}
                          style={{ width: total > 0 ? `${(item.count / total) * 100}%` : "0%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* FOLLOW-UP SUMMARY */}
                <div className={`border ${t.card} rounded-2xl p-6`}>
                  <h3 className={`text-sm font-semibold ${t.text} mb-4`}>Follow-up Summary</h3>
                  {[
                    { label: "Overdue", count: overdueCount, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", icon: <AlertTriangle size={14} /> },
                    { label: "Due Today", count: dueTodayCount, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", icon: <Calendar size={14} /> },
                    { label: "Upcoming", count: leads.filter(l => l.followup_date && l.followup_date.split("T")[0] > today).length, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: <CheckCircle size={14} /> },
                  ].map(item => (
                    <div key={item.label} className={`flex items-center justify-between p-3 rounded-xl border mb-2 ${item.bg}`}>
                      <span className={`inline-flex items-center gap-2 text-sm font-medium ${item.color}`}>
                        {item.icon} {item.label}
                      </span>
                      <span className={`text-lg font-bold ${item.color}`}>{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;