// FILE: client/src/App.js 

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

const API_URL = 'http://localhost:5000/api/tickets';
//const API_URL = 'https://dms-ticketing-module-nevaeh-sagar-kumar-singhs-projects.vercel.app/api/tickets';

function App() {
  const [tickets, setTickets] = useState([]);
  const [file, setFile] = useState(null); 
  const [formData, setFormData] = useState({
    type: 'Bug',
    priority: 'Low',
    moduleName: 'Data Entry',
    description: '',
    reportedBy: ''
  });

  
  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get(API_URL);
      setTickets(res.data);
    } catch (error) {
      console.error("Error connecting to server:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleFileChange = (e) => { 
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description || !formData.reportedBy) {
      alert("Please fill in Description and Username");
      return;
    }
    
    
    const data = new FormData();
    data.append('type', formData.type);
    data.append('priority', formData.priority);
    data.append('moduleName', formData.moduleName);
    data.append('description', formData.description);
    data.append('reportedBy', formData.reportedBy);
    
    if (file) {
      data.append('uploadedFile', file); 
    }
    
    try {
      await axios.post(API_URL, data, {
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      alert('Ticket Raised Successfully!');
      
      
      setFormData({ 
        type: 'Bug', 
        priority: 'Low', 
        moduleName: 'Data Entry', 
        description: '', 
        reportedBy: '' 
      });
      setFile(null); 
      document.getElementById('file-upload').value = ''; 
      
      fetchTickets(); 
    } catch (error) {
      console.error("Error submitting ticket:", error);
    }
  };


  
  const renderFileLink = (fileName) => {
    if (!fileName) return null;
    return (
      <a 
        href={`http://localhost:5000/uploads/${fileName}`} 
        target="_blank" 
        rel="noopener noreferrer"
        className="file-link"
      >
        View Uploaded File 📎
      </a>
    );
  };


  return (
    <div className="app-container">
      {}
      <header className="navbar">
        <h1>DMS Support Portal</h1>
        <p>Ticketing Module</p>
      </header>

      <div className="content-wrapper">
        
        {}
        <div className="form-card">
          <h2>Raise a New Ticket</h2>
          <form onSubmit={handleSubmit}>
            
            {}
            <div className="input-row">
              <div className="input-group">
                <label>Ticket Type</label>
                <select name="type" value={formData.type} onChange={handleChange}>
                  <option>Bug</option>
                  <option>Improvement</option>
                  <option>Feature Request</option>
                  <option>Support</option>
                </select>
              </div>
              
              <div className="input-group">
                <label>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>

            {}
            <div className="input-group">
              <label>Module / Stage</label>
              <select name="moduleName" value={formData.moduleName} onChange={handleChange}>
                <option>Data Entry</option>
                <option>QC1</option>
                <option>QC2</option>
                <option>Audit</option>
                <option>Report</option>
              </select>
            </div>

            <div className="input-group">
              <label>Reported By (Username)</label>
              <input 
                type="text" 
                name="reportedBy" 
                placeholder="Enter your username"
                value={formData.reportedBy} 
                onChange={handleChange} 
              />
            </div>

            {}
            <div className="input-group">
              <label>Description of Issue</label>
              <textarea 
                name="description" 
                rows="4" 
                placeholder="Please describe the issue in detail..."
                value={formData.description} 
                onChange={handleChange}
              ></textarea>
            </div>
            
            {}
            <div className="input-group"> 
                <label>Uploaded Files (Screenshot/Video Proof)</label>
                <input 
                    type="file" 
                    name="uploadedFile" 
                    id="file-upload" 
                    onChange={handleFileChange}
                    accept="image/*,video/*" 
                />
            </div>

            <button type="submit" className="submit-btn">Submit Ticket</button>
          </form>
        </div>

        {}
        <div className="ticket-feed">
          <h2>Recent Tickets</h2>
          <div className="tickets-container">
            {tickets.length === 0 ? <p className="no-data">No tickets found.</p> : (
              tickets.map((ticket) => (
                <div key={ticket._id} className="ticket-item">
                  <div className="ticket-top">
                    <span className="tk-id">{ticket.ticketId}</span>
                    <span className={`status-tag status-${ticket.status.replace(' ', '-').toLowerCase()}`}>
                      {ticket.status}
                    </span>
                  </div>
                  
                  <h3 className="ticket-title">
                    [{ticket.moduleName}] {ticket.type}
                  </h3>
                  
                  <p className="ticket-desc">{ticket.description}</p>
                  
                  <div className="ticket-meta">
                    <span className={`priority-tag p-${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                    {/* --- NEW: FILE LINK --- */}
                    {renderFileLink(ticket.uploadedFileName)}
                    {/* -------------------- */}
                    <span className="date">
                       User: <b>{ticket.reportedBy}</b> | {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;