import React, { useState } from "react";
import "./Task.css";

const TaskModal = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!title.trim() || !dueDate) return;
    onAdd(title, dueDate);
    setTitle("");
    setDueDate("");
    onClose();
  };

  return (
    <div className="task-modal-overlay">
      <div className="task-modal">
        <h3>Add New Task</h3>

        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <div className="task-modal-actions">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="add-btn" onClick={handleSubmit}>
            Add Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;

