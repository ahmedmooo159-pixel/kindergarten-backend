const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

// Initialize Cloudinary
const cloudinary = require('cloudinary').v2;
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const app = express();
const PORT = process.env.PORT || 3000;

// CORS - allows GitHub Pages and any origin
const corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-admin-key']
};

// Middleware
app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Root route (API only)
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Kindergarten API 🎉' });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'السيرفر يعمل بنجاح!' });
});

// API Routes
const apiRoutes = require('./src/server/routes/api');
app.use('/api', apiRoutes);

// Global Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.stack);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم.' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});