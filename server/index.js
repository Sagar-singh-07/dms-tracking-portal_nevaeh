// FILE: server/index.js 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer'); 
const path = require('path');     
const fs = require('fs');         

const app = express();
const PORT = 5000;


app.use(cors());
app.use(bodyParser.json());


app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); 


mongoose.connect('mongodb://127.0.0.1:27017/dmsTicketingDB')
    .then(() => console.log(" MongoDB Connected"))
    .catch(err => console.log(" MongoDB Error:", err));


const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR); 
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
        
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });


const ticketSchema = new mongoose.Schema({
    
    ticketId: { type: String, unique: true }, 
    type: { type: String, enum: ['Bug', 'Improvement', 'Feature Request', 'Support'], required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
    status: { type: String, enum: ['Open', 'In Progress', 'On Hold', 'Resolved'], default: 'Open' },
    moduleName: { type: String, enum: ['Data Entry', 'QC1', 'QC2', 'Audit', 'Report'], required: true },
    description: { type: String, required: true },
    reportedBy: { type: String, required: true },
    
    uploadedFileName: { type: String, default: null }, 
    
    assignedTo: { type: String, default: 'Unassigned' }, 
    createdAt: { type: Date, default: Date.now }
});

const Ticket = mongoose.model('Ticket', ticketSchema);


const generateTicketId = async () => {
    const count = await Ticket.countDocuments();
    const idNum = count + 1;
    return `TKID${idNum.toString().padStart(5, '0')}`;
};




app.post('/api/tickets', upload.single('uploadedFile'), async (req, res) => { 
    try {
        const newTicketId = await generateTicketId();
        
        const ticket = new Ticket({
            ticketId: newTicketId,
            type: req.body.type,
            priority: req.body.priority,
            moduleName: req.body.moduleName,
            description: req.body.description,
            reportedBy: req.body.reportedBy,
            uploadedFileName: req.file ? req.file.filename : null // <--- ADDED FILE NAME
        });

        const savedTicket = await ticket.save();
        res.status(201).json(savedTicket);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});


app.get('/api/tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ createdAt: -1 });
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Start Server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));