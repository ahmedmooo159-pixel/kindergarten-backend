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

// ── Applications ──
// router.post('/register', upload.single('childPhoto'), async (req, res) => {
//     try {
//         const data = { ...req.body };
//         if (req.file) data.childPhoto = await uploadImage(req.file.buffer, 'kindergarten/students');
//         data.status = 'pending';
//         data.created_at = new Date().toISOString();
//         const id = await dbService.createApplication(data);
//         res.status(201).json({ success: true, id });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });
// router.get('/status/:nationalId', async (req, res) => {
//     try {
//         const status = await dbService.getApplicationStatus(req.params.nationalId);
//         res.json({ success: true, data: status });
//     } catch (error) {
//         res.status(404).json({ success: false });
//     }
// });
// router.get('/applications', adminAuth, async (req, res) => {
//     try {
//         const apps = await dbService.getApplications('pending');
//         res.json({ success: true, data: apps });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });
// router.get('/applications/rejected', adminAuth, async (req, res) => {
//     try {
//         const apps = await dbService.getApplications('rejected');
//         res.json({ success: true, data: apps });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });
// router.put('/applications/:id/status', adminAuth, async (req, res) => {
//     try {
//         const { status, reason } = req.body;
//         if (status === 'approved') {
//             await dbService.approveApplication(req.params.id);
//         } else {
//             await dbService.updateApplicationStatus(req.params.id, status, reason);
//         }
//         res.json({ success: true });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });
// router.get('/approved', adminAuth, async (req, res) => {
//     try {
//         const students = await dbService.getApprovedApplications();
//         res.json({ success: true, data: students });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });
// router.delete('/applications/:id', adminAuth, async (req, res) => {
//     try {
//         await dbService.deleteApplication(req.params.id);
//         res.json({ success: true });
//     } catch (error) {
//         res.status(500).json({ success: false });
//     }
// });

// ── Contact ──



//ubdate application
router.post('/register', upload.single('childPhoto'), async (req, res) => {
    try {

        console.log("REGISTER BODY:", req.body);
        console.log("REGISTER FILE:", req.file ? req.file.originalname : "NO FILE");

        const data = { ...req.body };

        if (req.file) {
            console.log("Uploading image to Cloudinary...");
            data.childPhoto = await uploadImage(
                req.file.buffer,
                'kindergarten/students'
            );
            console.log("Cloudinary URL:", data.childPhoto);
        }

        data.status = 'pending';
        data.created_at = new Date().toISOString();

        console.log("Saving to database:", data);

        const id = await dbService.createApplication(data);

        console.log("Saved ID:", id);

        res.status(201).json({
            success: true,
            id
        });

    } catch (error) {

        console.error("REGISTER ERROR:", error);

        res.status(500).json({
            success:false,
            message:error.message
        });
    }
});

router.post('/contact', async (req, res) => {
    try {
        const data = { ...req.body, status: 'unread', created_at: new Date().toISOString() };
        await dbService.saveContactMessage(data);
        res.status(201).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.get('/messages', adminAuth, async (req, res) => {
    try {
        const msgs = await dbService.getMessages();
        res.json({ success: true, data: msgs });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// ── Gallery ──
router.get('/public/gallery', async (req, res) => {
    try {
        const gallery = await dbService.getGallery();
        res.json({ success: true, data: gallery });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.get('/gallery', adminAuth, async (req, res) => {
    try {
        const gallery = await dbService.getGallery();
        res.json({ success: true, data: gallery });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.post('/gallery', adminAuth, upload.array('photos', 10), async (req, res) => {
    try {
        const category = req.body.category || 'art';
        for (const file of req.files || []) {
            const url = await uploadImage(file.buffer, 'kindergarten/gallery');
            await dbService.createGalleryItem({ image_url: url, category, uploaded_by: 'admin', created_at: new Date().toISOString() });
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.delete('/gallery/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteGalleryItem(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// ── Teachers ──
router.get('/public/teachers', async (req, res) => {
    try {
        const teachers = await dbService.getTeachers();
        res.json({ success: true, data: teachers });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.post('/teachers', adminAuth, upload.single('photo'), async (req, res) => {
    try {
        const data = { ...req.body };
        if (req.file) data.photo_url = await uploadImage(req.file.buffer, 'kindergarten/staff');
        const t = await dbService.createTeacher(data);
        res.json({ success: true, data: t });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.delete('/teachers/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteTeacher(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// ── Programs ──
router.get('/public/programs', async (req, res) => {
    try {
        const programs = await dbService.getPrograms();
        res.json({ success: true, data: programs });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.post('/programs', adminAuth, upload.single('image'), async (req, res) => {
    try {
        const data = { ...req.body };
        if (data.features_json) try { data.features_json = JSON.parse(data.features_json); } catch(e){}
        if (req.file) data.image_url = await uploadImage(req.file.buffer, 'kindergarten/programs');
        const p = await dbService.createProgram(data);
        res.json({ success: true, data: p });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.delete('/programs/:id', adminAuth, async (req, res) => {
    try {
        await dbService.deleteProgram(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// ── Settings ──
router.get('/public/settings/:key', async (req, res) => {
    try {
        const setting = await dbService.getSettings(req.params.key);
        res.json({ success: true, data: setting });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
router.post('/settings', adminAuth, upload.single('director_photo'), async (req, res) => {
    try {
        const { key, value } = req.body;
        let valObj = JSON.parse(value);
        if (req.file) {
            valObj.photo_url = await uploadImage(req.file.buffer, 'kindergarten/staff');
        } else if (valObj.keep_photo) {
            const old = await dbService.getSettings(key);
            if (old && old.photo_url) valObj.photo_url = old.photo_url;
        }
        await dbService.updateSettings(key, valObj);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

module.exports = router;
