import React, { useState, useEffect } from "react";
import "./noteverse.css";
import { 
  FaBook, FaStar, FaUpload, FaSearch, FaThumbsUp, FaArrowRight, FaTrash, 
  FaSpinner, FaBookmark, FaRegBookmark, FaDownload, FaEllipsisV, FaBars,
  FaFilter, FaTimes, FaHome
} from "react-icons/fa";
import Quiz from "./Quiz"; 

const BOOKMARK_KEY = "noteverse_bookmarks_v1";

// --- Post Card Component ---
const PostCard = ({ post, user, bookmarks, toggleBookmark, handleLike, handleDownload, handleDelete, handleSelectForLearning }) => {
  const [showMenu, setShowMenu] = useState(false);

  const formatDate = (iso) => {
    if (!iso) return "";
    try {
      const dt = new Date(iso);
      return dt.toLocaleDateString() + " " + dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <div className="post-card">
      <div className="post-card-header">
        <div className="post-title-group">
          <h3 className="post-title">{post.title}</h3>
          <span className="post-filename">{post.fileName}</span>
        </div>
        <div className="post-menu-container">
          <button className="menu-toggle-btn" onClick={() => setShowMenu(p => !p)}>
            <FaEllipsisV />
          </button>
          {showMenu && (
            <div className="post-menu">
              <button className="menu-item learn-item" onClick={() => { handleSelectForLearning(post); setShowMenu(false); }}>
                <FaStar /> AI Tutor
              </button>
              {post.uploader === user.displayName && (
                <button className="menu-item delete-item" onClick={() => { handleDelete(post._id); setShowMenu(false); }}>
                  <FaTrash /> Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="post-description">{post.description}</p>
      
      <div className="post-meta-strip">
        <span className="uploader-tag">@{post.uploader}</span>
        <span className="date-tag">{post.createdAt ? formatDate(post.createdAt) : "Just Now"}</span>
      </div>

      <div className="post-actions-bar">
        <div className="action-group-left">
          <button className={`like-btn ${post.likes > 0 ? 'has-likes' : ''}`} onClick={() => handleLike(post._id)}>
            <FaThumbsUp /> <span>{post.likes || 0}</span>
          </button>
          <button className="bookmark-btn" onClick={() => toggleBookmark(post._id)}>
            {bookmarks.includes(post._id) ? <FaBookmark className="bookmarked" /> : <FaRegBookmark />}
          </button>
        </div>
        <button className="download-btn-pill" onClick={() => handleDownload(post)}>
          <FaDownload /> Download
        </button>
      </div>
    </div>
  );
};

// --- Main NoteVerse Component ---
const NoteVerse = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState("Notes");
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFileForActivity, setSelectedFileForActivity] = useState(null);
  const [activityType, setActivityType] = useState("Quiz");
  const [generatedContent, setGeneratedContent] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [sortMode, setSortMode] = useState("latest");
  const [showMyUploadsOnly, setShowMyUploadsOnly] = useState(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 6;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchNotes = async () => {
    try {
      const res = await fetch("https://uniprep-po35.onrender.com/api/notes");
      const data = await res.json();
      setPosts(data || []);
    } catch (err) {
      console.error("Error fetching notes:", err);
    }
  };

  useEffect(() => { fetchNotes(); }, []);
  useEffect(() => { try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks)); } catch {} }, [bookmarks]);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleUpload = async () => {
    if (!title || !description || !file) { alert("Please fill all fields and select a file."); return; }
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("uploader", user.displayName);
    formData.append("file", file);

    try {
      setUploading(true);
      const res = await fetch("https://uniprep-po35.onrender.com/api/notes", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const newNote = await res.json();
      setPosts(prev => [newNote, ...prev]);
      setTitle(""); setDescription(""); setFile(null); setCurrentPage(1);
      alert("Upload successful!");
    } catch (err) {
      console.error(err);
      alert("Upload failed! Try again.");
    } finally { setUploading(false); }
  };

  const handleLike = async (id) => {
    try {
      const res = await fetch(`https://uniprep-po35.onrender.com/api/notes/${id}/like`, { method: "POST" });
      const updated = await res.json();
      setPosts(prev => prev.map(p => (p._id === id ? updated : p)));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await fetch(`https://uniprep-po35.onrender.com/api/notes/${id}`, { method: "DELETE" });
      setPosts(prev => prev.filter(p => p._id !== id));
    } catch (err) { console.error(err); alert("Failed to delete note"); }
  };

  const handleSelectForLearning = (post) => {
    setSelectedFileForActivity(post);
    setGeneratedContent(null);
    setActiveTab("Learning");
  };

  const handleGenerate = async () => {
    if (!selectedFileForActivity) { alert("Please select a file."); return; }
    setGeneratedContent(<FaSpinner className="spin loading-icon" />);
    try {
      const res = await fetch("https://uniprep-po35.onrender.com/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId: selectedFileForActivity._id, type: activityType }),
      });
      const data = await res.json();
      setGeneratedContent(data.content);
    } catch (err) {
      console.error(err);
      setGeneratedContent("Error generating content.");
      alert("Failed to generate content");
    }
  };

  const toggleBookmark = (id) => {
    setBookmarks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [id, ...prev]);
  };

  const handleDownload = (post) => {
    if (!post.fileUrl) return alert("File URL not available.");
    window.open(post.fileUrl, "_blank");
  };

  const applyFiltersAndSort = () => {
    let list = [...posts];
    if (showMyUploadsOnly) list = list.filter(p => p.uploader === user.displayName);
    if (showBookmarksOnly) list = list.filter(p => bookmarks.includes(p._id));
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(p => (p.title || "").toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortMode === "latest") return a.createdAt && b.createdAt ? new Date(b.createdAt) - new Date(a.createdAt) : b._id.localeCompare(a._id);
      if (sortMode === "likes") return (b.likes || 0) - (a.likes || 0);
      return 0;
    });
    return list;
  };

  const filteredSorted = applyFiltersAndSort();
  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE));
  useEffect(() => { if (currentPage > totalPages) setCurrentPage(1); }, [filteredSorted.length, totalPages]);
  const paginatedPosts = filteredSorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  
  const goToPrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const goToNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));
  const goToPage = (n) => setCurrentPage(() => Math.min(Math.max(1, n), totalPages));

  return (
    <div className="noteverse-app-shell">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      <aside className={`noteverse-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <FaBook className="brand-icon" />
          <span>NoteVerse</span>
        </div>
        
        <nav className="sidebar-nav">
          <button className={`nav-link ${activeTab === "Notes" ? "is-active" : ""}`} onClick={() => { setActiveTab("Notes"); setSidebarOpen(false); }}>
            <FaBook /> <span>Explore Notes</span>
          </button>
          <button className={`nav-link ${activeTab === "Learning" ? "is-active" : ""}`} onClick={() => { setActiveTab("Learning"); setGeneratedContent(null); setSidebarOpen(false); }}>
            <FaStar /> <span>AI Learning Hub</span>
          </button>
          <div className="nav-divider"></div>
          <button className="nav-link home-link" onClick={onBack}>
            <FaHome /> <span>Back to Home</span>
          </button>
        </nav>
      </aside>

      <main className="noteverse-main">
        <header className="main-header">
          <button className="mobile-toggle" onClick={() => setSidebarOpen(true)}>
            <FaBars />
          </button>
          <div className="header-greeting">
            <h1>Welcome back, {user.displayName.split(" ")[0]}!</h1>
            <p>What are we learning today?</p>
          </div>
        </header>

        <div className="main-content">
          {activeTab === "Notes" ? (
            <div className="notes-layout">
              {/* Left Column: Feed */}
              <div className="feed-column">
                <div className="search-bar-wrapper">
                  <FaSearch className="search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search titles or descriptions..." 
                    value={searchTerm} 
                    onChange={(e)=>{ setSearchTerm(e.target.value); setCurrentPage(1); }} 
                  />
                  {searchTerm && <FaTimes className="clear-search" onClick={() => setSearchTerm("")} />}
                </div>

                <div className="posts-grid">
                  {paginatedPosts.length === 0 ? (
                    <div className="empty-state">
                      <p>No resources found matching your filters.</p>
                    </div>
                  ) : (
                    paginatedPosts.map(post => (
                      <PostCard 
                        key={post._id} post={post} user={user} bookmarks={bookmarks} toggleBookmark={toggleBookmark}
                        handleLike={handleLike} handleDownload={handleDownload} handleDelete={handleDelete}
                        handleSelectForLearning={handleSelectForLearning} 
                      />
                    ))
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="pagination-container">
                    <button className="pag-btn" onClick={goToPrev} disabled={currentPage===1}>Prev</button>
                    <div className="pag-numbers">
                      {Array.from({ length: totalPages }).map((_, i) => {
                        const pageNum = i+1;
                        return <button key={pageNum} className={`pag-num ${pageNum===currentPage?"is-active":""}`} onClick={()=>goToPage(pageNum)}>{pageNum}</button>;
                      })}
                    </div>
                    <button className="pag-btn" onClick={goToNext} disabled={currentPage===totalPages}>Next</button>
                  </div>
                )}
              </div>

              {/* Right Column: Actions */}
              <div className="actions-column">
                <div className="upload-card">
                  <h3><FaUpload /> Share Resource</h3>
                  <div className="input-group">
                    <input type="text" placeholder="Note Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                    <textarea placeholder="Brief description..." value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
                    <label className={`file-drop-zone ${file ? 'has-file' : ''}`}>
                      <FaUpload />
                      <span>{file ? file.name : "Choose PDF / Doc"}</span>
                      <input type="file" onChange={(e) => setFile(e.target.files[0])} hidden />
                    </label>
                  </div>
                  <button className="submit-upload-btn" onClick={handleUpload} disabled={uploading}>
                    {uploading ? <FaSpinner className="spin" /> : "Publish to Verse"}
                  </button>
                </div>

                <div className="filters-card">
                  <h3><FaFilter /> Refine Feed</h3>
                  <div className="filter-options">
                    <label className="checkbox-ui">
                      <input type="checkbox" checked={showMyUploadsOnly} onChange={(e) => { setShowMyUploadsOnly(e.target.checked); setCurrentPage(1); }} />
                      <span>Show My Uploads</span>
                    </label>
                    <label className="checkbox-ui">
                      <input type="checkbox" checked={showBookmarksOnly} onChange={(e) => { setShowBookmarksOnly(e.target.checked); setCurrentPage(1); }} />
                      <span>Show Bookmarks</span>
                    </label>
                    <div className="sort-group">
                      <span>Sort By:</span>
                      <select value={sortMode} onChange={(e) => { setSortMode(e.target.value); setCurrentPage(1); }}>
                        <option value="latest">Recently Added</option>
                        <option value="likes">Highest Rated</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="learning-container">
              <Quiz 
                selectedFile={selectedFileForActivity}
                activityType={activityType}
                setActivityType={setActivityType}
                generatedContent={generatedContent}
                setGeneratedContent={setGeneratedContent}
                handleGenerate={handleGenerate}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default NoteVerse;