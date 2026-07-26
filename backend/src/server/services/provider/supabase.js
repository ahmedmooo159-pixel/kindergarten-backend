const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';
let supabase = null;
if (supabaseUrl && supabaseServiceKey) {
    supabase = createClient(supabaseUrl, supabaseServiceKey);
    console.log('✅ Supabase initialized');
}

function requireClient() {
    if (!supabase) throw new Error('Supabase client not initialized');
}

const SupabaseProvider = {
    async createApplication(data) {
        requireClient();
        
        // Clean and validate required fields
        const cleanedData = {
            // Child Data
            childName: data.childName?.trim() || null,
            birthDate: data.birthDate || null,
            age: data.age || null,
            gender: data.gender || null,
            nationalId: data.nationalId || null,
            nationality: data.nationality || 'egyptian',
            childPhoto: data.childPhoto || null,
            address: data.address?.trim() || null,

            // Father Data
            fatherName: data.fatherName?.trim() || null,
            fatherPhone: data.fatherPhone?.trim() || null,
            fatherEmail: data.fatherEmail?.trim() || null,
            fatherJob: data.fatherJob?.trim() || null,

            // Mother Data
            motherName: data.motherName?.trim() || null,
            motherPhone: data.motherPhone?.trim() || null,
            motherEmail: data.motherEmail?.trim() || null,
            motherJob: data.motherJob?.trim() || null,
            diffAddress: data.diffAddress === 'true' || data.diffAddress === true || false,

            // Emergency Contacts
            emName1: data.emName1?.trim() || null,
            emRelation1: data.emRelation1 || null,
            emPhone1: data.emPhone1?.trim() || null,
            emName2: data.emName2 || null,
            emRelation2: data.emRelation2 || null,
            emPhone2: data.emPhone2 || null,

            // Medical Data
            bloodType: data.bloodType || null,
            hasAllergy: data.hasAllergy || 'no',
            allergyDetails: data.allergyDetails || null,
            chronicDiseases: data.chronicDiseases || null,
            medicines: data.medicines || null,
            doctorName: data.doctorName || null,
            doctorPhone: data.doctorPhone || null,
            vaccinations: data.vaccinations || 'no',

            // Educational Data
            prevNursery: data.prevNursery || 'no',
            prevNurseryName: data.prevNurseryName || null,
            prevNurseryReason: data.prevNurseryReason || null,
            language: data.language || 'arabic',
            speechLevel: data.speechLevel || 'good',

            // Authorized Persons (Array)
            authorizedPersons: data.authorizedPersons ? JSON.stringify(data.authorizedPersons) : '[]',

            // Subscription Data
            startDate: data.startDate || null,
            period: data.period || 'morning',
            transportation: data.transportation || 'parent',
            busLine: data.busLine || null,

            // Agreements
            agreeRules: data.agreeRules === 'true' || data.agreeRules === true || false,
            agreeData: data.agreeData === 'true' || data.agreeData === true || false,
            agreePhotos: data.agreePhotos === 'true' || data.agreePhotos === true || false,
            subBus: data.subBus === 'true' || data.subBus === true || false,
            subUniform: data.subUniform === 'true' || data.subUniform === true || false,

            // Status
            status: 'pending',
            createdAt: new Date().toISOString(),
            created_at: new Date().toISOString()
        };

        console.log('✅ Cleaned Data:', JSON.stringify(cleanedData, null, 2));

        try {
            const { data: inserted, error } = await supabase
                .from('Applications')
                .insert([cleanedData])
                .select('id');

            if (error) {
                console.error('❌ Supabase Error:', error);
                throw new Error(`Database Error: ${error.message}`);
            }

            console.log('✅ Successfully inserted with ID:', inserted[0].id);
            return inserted[0].id;
        } catch (err) {
            console.error('❌ createApplication Error:', err);
            throw err;
        }
    },

    async getApplicationStatus(nationalId) {
        requireClient();

        try {
            console.log(`🔍 Searching for nationalId: ${nationalId}`);

            // أولاً: ابحث في ApprovedStudents (للطلاب المقبولين)
            console.log(`📌 Step 1: Checking ApprovedStudents...`);
            const { data: approved, error: approvedError } = await supabase
                .from('ApprovedStudents')
                .select('*')
                .eq('nationalId', nationalId);

            if (!approvedError && approved && approved.length > 0) {
                const app = approved[0];
                console.log('✅ Found in ApprovedStudents:', app);
                return {
                    childName: app.childName,
                    status: 'approved',
                    message: 'تم قبول طلبك بنجاح! 🎉'
                };
            }

            // ثانياً: ابحث في Applications (للطلبات المعلقة والمرفوضة)
            console.log(`📌 Step 2: Checking Applications...`);
            const { data: applications, error: appError } = await supabase
                .from('Applications')
                .select('*')
                .eq('nationalId', nationalId);

            if (!appError && applications && applications.length > 0) {
                const app = applications[0];
                console.log('✅ Found in Applications:', app);

                if (app.status === 'approved') {
                    return {
                        childName: app.childName,
                        status: 'approved',
                        message: 'تم قبول طلبك بنجاح! 🎉'
                    };
                } else if (app.status === 'rejected') {
                    return {
                        childName: app.childName,
                        status: 'rejected',
                        rejectionReason: app.rejectionReason || 'لم يتم تحديد السبب',
                        message: `تم رفض طلبك - السبب: ${app.rejectionReason || 'لم يُحدد'}`
                    };
                } else {
                    // pending
                    return {
                        childName: app.childName,
                        status: 'pending',
                        message: 'طلبك قيد المراجعة ⏳'
                    };
                }
            }

            // لم يتم العثور على الطلب
            console.log('❌ Not found in either table');
            throw new Error('لم نجد طلباً بهذا الرقم القومي');

        } catch (error) {
            console.error('❌ getApplicationStatus Error:', error);
            throw error;
        }
    },
    async getApplications(status) {
        requireClient();
        const { data, error } = await supabase.from('Applications').select('*').eq('status', status).order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async updateApplicationStatus(id, status, reason = null) {
        requireClient();
        const { error } = await supabase.from('Applications').update({ status, rejectionReason: reason }).eq('id', id);
        if (error) throw error;
        return true;
    },
    async approveApplication(id) {
        requireClient();
        const { data: app, error: appErr } = await supabase.from('Applications').select('*').eq('id', id).single();
        if (appErr) throw appErr;

        const approvedData = {
            childName: app.childName,
            birthDate: app.birthDate,
            age: app.age,
            gender: app.gender,
            nationalId: app.nationalId,
            nationality: app.nationality,
            childPhoto: app.childPhoto,
            address: app.address,
            fatherName: app.fatherName,
            fatherPhone: app.fatherPhone,
            fatherEmail: app.fatherEmail,
            fatherJob: app.fatherJob,
            motherName: app.motherName,
            motherPhone: app.motherPhone,
            motherEmail: app.motherEmail,
            motherJob: app.motherJob,
            emName1: app.emName1,
            emRelation1: app.emRelation1,
            emPhone1: app.emPhone1,
            emName2: app.emName2,
            emRelation2: app.emRelation2,
            emPhone2: app.emPhone2,
            bloodType: app.bloodType,
            hasAllergy: app.hasAllergy,
            allergyDetails: app.allergyDetails,
            language: app.language,
            speechLevel: app.speechLevel,
            startDate: app.startDate,
            period: app.period,
            transportation: app.transportation,
            busLine: app.busLine,
            approvalDate: new Date().toISOString()
        };

        const { error: insErr } = await supabase.from('ApprovedStudents').insert([approvedData]);
        if (insErr) throw insErr;

        const { error: updErr } = await supabase.from('Applications').update({ status: 'approved' }).eq('id', id);
        if (updErr) throw updErr;

        return true;
    },
    async getApprovedApplications() {
        requireClient();
        const { data, error } = await supabase.from('ApprovedStudents').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async deleteApplication(id) {
        requireClient();
        const { error } = await supabase.from('Applications').delete().eq('id', id);
        if (error) throw error;
        return true;
    },
    async saveContactMessage(data) {
        requireClient();
        
        // Clean and map field names to match database schema
        const cleanedData = {
            sender_name: data.sender_name || data.senderName || null,
            sender_contact: data.sender_contact || data.senderContact || null,
            message: data.message || data.senderMessage || null,
            status: 'unread',
            created_at: new Date().toISOString()
        };

        console.log('✅ Contact Message Data:', cleanedData);

        try {
            const { data: inserted, error } = await supabase
                .from('ContactMessages')
                .insert([cleanedData])
                .select('id');

            if (error) {
                console.error('❌ Supabase Error:', error);
                throw new Error(`Database Error: ${error.message}`);
            }

            console.log('✅ Message saved with ID:', inserted[0].id);
            return inserted[0].id;
        } catch (err) {
            console.error('❌ saveContactMessage Error:', err);
            throw err;
        }
    },
    async getMessages() {
        requireClient();
        const { data, error } = await supabase.from('ContactMessages').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async getTeachers() {
        requireClient();
        const { data, error } = await supabase.from('Teachers').select('*').order('created_at', { ascending: true });
        if (error) throw error;
        return data;
    },
    async createTeacher(data) {
        requireClient();
        const { data: inserted, error } = await supabase.from('Teachers').insert([data]).select();
        if (error) throw error;
        return inserted[0];
    },
    async deleteTeacher(id) {
        requireClient();
        const { error } = await supabase.from('Teachers').delete().eq('id', id);
        if (error) throw error;
        return true;
    },
    async getPrograms() {
        requireClient();
        const { data, error } = await supabase.from('Programs').select('*').order('created_at', { ascending: true });
        if (error) throw error;
        return data;
    },
    async createProgram(data) {
        requireClient();
        const { data: inserted, error } = await supabase.from('Programs').insert([data]).select();
        if (error) throw error;
        return inserted[0];
    },
    async deleteProgram(id) {
        requireClient();
        const { error } = await supabase.from('Programs').delete().eq('id', id);
        if (error) throw error;
        return true;
    },
    async getSettings(key) {
        requireClient();
        const { data, error } = await supabase.from('Settings').select('value').eq('key', key).single();
        if (error && error.code !== 'PGRST116') throw error;
        return data ? data.value : null;
    },
    async updateSettings(key, value) {
        requireClient();
        const { error } = await supabase.from('Settings').upsert({ key, value });
        if (error) throw error;
        return true;
    },
    async getGallery() {
        requireClient();
        const { data, error } = await supabase.from('GalleryItems').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async createGalleryItem(data) {
        requireClient();
        const { data: inserted, error } = await supabase.from('GalleryItems').insert([data]).select('id');
        if (error) throw error;
        return inserted[0].id;
    },
    async deleteGalleryItem(id) {
        requireClient();
        const { error } = await supabase.from('GalleryItems').delete().eq('id', id);
        if (error) throw error;
        return true;
    }
};

module.exports = SupabaseProvider;
