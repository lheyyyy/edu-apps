// src/Admin/AdminNoteVerse.jsx
import React, { useState, useEffect } from "react";
import "./AdminNoteVerse.css";
import { FaTrash, FaSpinner, FaDownload, FaFileAlt, FaSearch } from "react-icons/fa";

const AdminNoteVerse = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch all uploaded notes/resources
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://uniprep-po35.onrender.com/api/notes");
      const data = await res.json();
      setPosts(data || []);
    } catch (err) {
      console.error("Failed to fetch NoteVerse posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Delete post (admin)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) return;
    try {
      await fetch(`https://uniprep-po35.onrender.com/api/notes/${id}`, { method: "DELETE" });
      setPosts(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete file.");
    }
  };

  // Download post file
  const handleDownload = (post) => {
    if (!post.fileUrl) return alert("File URL not available.");
    window.open(post.fileUrl, "_blank"); 
  };

  const formatDate = (iso) => {
    if (!iso) return "N/A";
    const dt = new Date(iso);
    return dt.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
  };

  // Filter posts based on search term
  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.uploader.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-noteverse-container">
      <header className="admin-header">
        <div className="header-text">
          <h1>NoteVerse Management</h1>
          <p>Review, download, or moderate community-shared resources.</p>
        </div>
        <div className="stats-badge">
          <strong>{posts.length}</strong> Total Files
        </div>
      </header>

      <div className="admin-controls">
        <div className="search-wrapper">
          <FaSearch className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by title or uploader..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <FaSpinner className="spin-icon" />
          <p>Loading NoteVerse resources...</p>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="admin-noteverse-table">
              <thead>
                <tr>
                  <th>Resource Info</th>
                  <th>Uploader</th>
                  <th>File Name</th>
                  <th>Date Uploaded</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-msg">
                      {searchTerm ? "No results match your search." : "No uploaded files found."}
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map(post => (
                    <tr key={post._id}>
                      <td className="info-cell">
                        <div className="file-icon-bg">
                          <FaFileAlt />
                        </div>
                        <div className="text-group">
                          <span className="post-title">{post.title}</span>
                          <span className="post-desc">{post.description}</span>
                        </div>
                      </td>
                      <td>
                        <span className="uploader-tag">{post.uploader}</span>
                      </td>
                      <td className="file-name-text">{post.fileName}</td>
                      <td className="date-text">{formatDate(post.createdAt)}</td>
                      <td>
                        <div className="admin-actions">
                          <button 
                            className="btn-action download"
                            onClick={() => handleDownload(post)}
                            title="Download File"
                          >
                            <FaDownload />
                          </button>
                          <button 
                            className="btn-action delete" 
                            onClick={() => handleDelete(post._id)}
                            title="Delete File"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNoteVerse;