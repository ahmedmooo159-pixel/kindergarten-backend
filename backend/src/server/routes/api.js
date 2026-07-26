const express = require('express');
const router = express.Router();
const multer = require('multer');
const dbService = require('../services/database');
const { uploadImage } = require('../services/cloudinary');

const upload = multer({ storage: multer.memoryStorage() });

// Admin auth middleware
const adminAuth = (req, res, next) => {
    const key = req.headers['x-admin-key'];
    if (key === process.env.ADMIN_PASSWORD) {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Unauthorized' });
    }
};

// ========== APPLICATIONS / REGISTRATION ==========

// Submit new registration
router.post('/register', upload.single('childPhoto'), async (req, res) => {
    try {
        console.log("REGISTER BODY:", req.body);
        console.log("REGISTER FILE:", req.file ? req.file.originalname : "NO FILE");

        const data = { ...req.body };

        // Try to upload image if provided
        if (req.file) {
            try {
                console.log("Uploading image to Cloudinary...");
                data.childPhoto = await uploadImage(
                    req.file.buffer,
                    'kindergarten/students'
                );
                console.log("✅ Cloudinary URL:", data.childPhoto);
            } catch (uploadError) {
                console.warn("⚠️ Image upload failed (continuing without image):", uploadError.message);
                data.childPhoto = null;
            }
        }

        data.status = 'pending';
        data.created_at = new Date().toISOString();

        console.log("Saving to database:", data);

        const id = await dbService.createApplication(data);

        console.log("✅ Saved ID:", id);

        res.status(201).json({
            success: true,
            id,
            message: 'تم استلام الطلب بنجاح'
        });

    } catch (error) {
        console.error("❌ REGISTER ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message || 'حدث خطأ في الخادم'
        });
    }
});

// Check application status by nationalId
router.get('/status/:nationalId', async (req, res) => {
    try {
        console.log(`Fetching status for nationalId: ${req.params.nationalId}`);
        
        const status = await dbService.getApplicationStatus(req.params.nationalId);
        
        if (!status) {
            return res.status(404).json({ 
                success: false, 
                message: 'لم نجد الطلب. تأكد من رقم الهوية.' 
            });
        }
        
        res.json({ success: true, data: status });
    } catch (error) {
        console.error('Error fetching status:', error);
        res.status(404).json({ 
            success: false, 
            message: 'حدث خطأ في البحث عن الطلب' 
        });
    }
});

// Get all pending applications (Admin)
router.get('/applications', adminAuth, async (req, res) => {
    try {
        const apps = await dbService.getApplications('pending');
        res.json({ success: true, data: apps });
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all rejected applications (Admin)
router.get('/applications/rejected', adminAuth, async (req, res) => {
    try {
        const apps = await dbService.getApplications('rejected');
        res.json({ success: true, data: apps });
    } catch (error) {
        console.error('Error fetching rejected applications:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update application status (Admin)
router.put('/applications/:id/status', adminAuth, async (req, res) => {
    try {
        const { status, reason } = req.body;
        if (status === 'approved') {
            await dbService.approveApplication(req.params.id);
        } else {
            await dbService.updateApplicationStatus(req.params.id, status, reason);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating application status:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all approved students (Admin)
router.get('/approved', adminAuth, async (req, res) => {
    try {
        const students = await dbService.getApprovedApplications();
        res.json({ success: true, data: students });
    } catch (error) {
        console.error('Error fetching approved students:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete application (Admin)
router.delete('/applications/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteApplication(req.params.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting application:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== CONTACT MESSAGES ==========

// Submit contact message
router.post('/contact', async (req, res) => {
    try {
        const data = { 
            ...req.body, 
            status: 'unread', 
            created_at: new Date().toISOString() 
        };
        await dbService.saveContactMessage(data);
        res.status(201).json({ success: true });
    } catch (error) {
        console.error('Error saving contact message:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all contact messages (Admin)
router.get('/messages', adminAuth, async (req, res) => {
    try {
        const msgs = await dbService.getMessages();
        res.json({ success: true, data: msgs });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== GALLERY ==========

// Get gallery (Public)
router.get('/public/gallery', async (req, res) => {
    try {
        const gallery = await dbService.getGallery();
        res.json({ success: true, data: gallery });
    } catch (error) {
        console.error('Error fetching gallery:', error);
        res.status(500).json({ success: false });
    }
});

// Get gallery (Admin)
router.get('/gallery', adminAuth, async (req, res) => {
    try {
        const gallery = await dbService.getGallery();
        res.json({ success: true, data: gallery });
    } catch (error) {
        console.error('Error fetching gallery:', error);
        res.status(500).json({ success: false });
    }
});

// Add gallery items (Admin)
router.post('/gallery', adminAuth, upload.array('photos', 10), async (req, res) => {
    try {
        const category = req.body.category || 'art';
        for (const file of req.files || []) {
            try {
                const url = await uploadImage(file.buffer, 'kindergarten/gallery');
                await dbService.createGalleryItem({ 
                    image_url: url, 
                    category, 
                    uploaded_by: 'admin', 
                    created_at: new Date().toISOString() 
                });
            } catch (uploadError) {
                console.warn('Image upload failed:', uploadError.message);
            }
        }
        res.json({ success: true });
    } catch (error) {
        console.error('Error uploading gallery:', error);
        res.status(500).json({ success: false });
    }
});

// Delete gallery item (Admin)
router.delete('/gallery/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteGalleryItem(req.params.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting gallery item:', error);
        res.status(500).json({ success: false });
    }
});

// ========== TEACHERS ==========

// Get teachers (Public)
router.get('/public/teachers', async (req, res) => {
    try {
        const teachers = await dbService.getTeachers();
        res.json({ success: true, data: teachers });
    } catch (error) {
        console.error('Error fetching teachers:', error);
        res.status(500).json({ success: false });
    }
});

// Add teacher (Admin)
router.post('/teachers', adminAuth, upload.single('photo'), async (req, res) => {
    try {
        const data = { ...req.body };
        if (req.file) {
            try {
                data.photo_url = await uploadImage(req.file.buffer, 'kindergarten/staff');
            } catch (uploadError) {
                console.warn('Photo upload failed:', uploadError.message);
            }
        }
        const t = await dbService.createTeacher(data);
        res.json({ success: true, data: t });
    } catch (error) {
        console.error('Error creating teacher:', error);
        res.status(500).json({ success: false });
    }
});

// Delete teacher (Admin)
router.delete('/teachers/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteTeacher(req.params.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting teacher:', error);
        res.status(500).json({ success: false });
    }
});

// ========== PROGRAMS ==========

// Get programs (Public)
router.get('/public/programs', async (req, res) => {
    try {
        const programs = await dbService.getPrograms();
        res.json({ success: true, data: programs });
    } catch (error) {
        console.error('Error fetching programs:', error);
        res.status(500).json({ success: false });
    }
});

// Add program (Admin)
router.post('/programs', adminAuth, upload.single('image'), async (req, res) => {
    try {
        const data = { ...req.body };
        if (data.features_json) {
            try {
                data.features_json = JSON.parse(data.features_json);
            } catch (e) {
                console.warn('Failed to parse features_json');
            }
        }
        if (req.file) {
            try {
                data.image_url = await uploadImage(req.file.buffer, 'kindergarten/programs');
            } catch (uploadError) {
                console.warn('Image upload failed:', uploadError.message);
            }
        }
        const p = await dbService.createProgram(data);
        res.json({ success: true, data: p });
    } catch (error) {
        console.error('Error creating program:', error);
        res.status(500).json({ success: false });
    }
});

// Delete program (Admin)
router.delete('/programs/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteProgram(req.params.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting program:', error);
        res.status(500).json({ success: false });
    }
});

// ========== SETTINGS ==========

// Get settings (Public)
router.get('/public/settings/:key', async (req, res) => {
    try {
        const setting = await dbService.getSettings(req.params.key);
        res.json({ success: true, data: setting });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false });
    }
});

// Update settings (Admin)
router.post('/settings', adminAuth, upload.single('director_photo'), async (req, res) => {
    try {
        const { key, value } = req.body;
        let valObj = JSON.parse(value);
        
        if (req.file) {
            try {
                valObj.photo_url = await uploadImage(req.file.buffer, 'kindergarten/staff');
            } catch (uploadError) {
                console.warn('Photo upload failed:', uploadError.message);
                // Keep old photo if upload fails
                if (valObj.keep_photo) {
                    const old = await dbService.getSettings(key);
                    if (old && old.photo_url) {
                        valObj.photo_url = old.photo_url;
                    }
                }
            }
        } else if (valObj.keep_photo) {
            const old = await dbService.getSettings(key);
            if (old && old.photo_url) {
                valObj.photo_url = old.photo_url;
            }
        }
        
        await dbService.updateSettings(key, valObj);
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ success: false });
    }
});

module.exports = router;
