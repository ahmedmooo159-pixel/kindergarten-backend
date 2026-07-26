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
        const { data: inserted, error } = await supabase.from('Applications').insert([data]).select('id');
        if (error) throw error;
        return inserted[0].id;
    },
    async getApplicationStatus(nationalId) {
        requireClient();
        const { data, error } = await supabase.from('Applications').select('childName, status, reason').eq('nationalId', nationalId).single();
        if (error) throw error;
        return data;
    },
    async getApplications(status) {
        requireClient();
        const { data, error } = await supabase.from('Applications').select('*').eq('status', status).order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async updateApplicationStatus(id, status, reason = null) {
        requireClient();
        const { error } = await supabase.from('Applications').update({ status, reason }).eq('id', id);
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
            medicalHistory: app.medicalHistory,
            program: app.program,
            startDate: app.startDate,
            busSubscription: app.busSubscription,
            busAddress: app.busAddress,
            notes: app.notes,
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
        const { data: inserted, error } = await supabase.from('ContactMessages').insert([data]).select('id');
        if (error) throw error;
        return inserted[0].id;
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
        const { data, error } = await supabase.from('Gallery').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },
    async createGalleryItem(data) {
        requireClient();
        const { data: inserted, error } = await supabase.from('Gallery').insert([data]).select('id');
        if (error) throw error;
        return inserted[0].id;
    },
    async deleteGalleryItem(id) {
        requireClient();
        const { error } = await supabase.from('Gallery').delete().eq('id', id);
        if (error) throw error;
        return true;
    }
};

module.exports = SupabaseProvider;
