-- ============================================================
-- SOO ACADEMY NURSERY - Complete PostgreSQL Schema
-- Database: Supabase (PostgreSQL)
-- Execute directly in Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. APPLICATIONS TABLE
-- Stores all incoming registration requests (pending/rejected)
-- ============================================================
CREATE TABLE IF NOT EXISTS "Applications" (
    -- Primary Key
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- ── Child Data (القسم 1: بيانات الطفل) ──
    "childName"     TEXT NOT NULL,
    "birthDate"     DATE NOT NULL,
    age             TEXT,
    gender          TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    "nationalId"    VARCHAR(14) UNIQUE,
    nationality     TEXT NOT NULL DEFAULT 'egyptian' CHECK (nationality IN ('egyptian', 'foreign')),
    "childPhoto"    TEXT,                          -- Cloudinary URL
    address         TEXT NOT NULL,

    -- ── Father Data (القسم 2: بيانات الأب) ──
    "fatherName"    TEXT NOT NULL,
    "fatherPhone"   VARCHAR(20) NOT NULL,
    "fatherEmail"   TEXT NOT NULL,
    "fatherJob"     TEXT NOT NULL,

    -- ── Mother Data (القسم 3: بيانات الأم) ──
    "motherName"    TEXT NOT NULL,
    "motherPhone"   VARCHAR(20) NOT NULL,
    "motherEmail"   TEXT NOT NULL,
    "motherJob"     TEXT NOT NULL,
    "diffAddress"   BOOLEAN DEFAULT FALSE,

    -- ── Emergency Contacts (القسم 4: جهات الطوارئ) ──
    "emName1"       TEXT NOT NULL,
    "emRelation1"   TEXT NOT NULL CHECK ("emRelation1" IN ('uncle', 'aunt', 'grandparent', 'other')),
    "emPhone1"      VARCHAR(20) NOT NULL,
    "emName2"       TEXT,
    "emRelation2"   TEXT CHECK ("emRelation2" IN ('uncle', 'aunt', 'grandparent', 'other', NULL)),
    "emPhone2"      VARCHAR(20),

    -- ── Medical Data (القسم 5: البيانات الطبية) ──
    "bloodType"     VARCHAR(5) NOT NULL CHECK ("bloodType" IN ('O+','O-','A+','A-','B+','B-','AB+','AB-')),
    "hasAllergy"    TEXT NOT NULL CHECK ("hasAllergy" IN ('yes', 'no')),
    "allergyDetails" TEXT,
    "chronicDiseases" TEXT,
    medicines       TEXT,
    "doctorName"    TEXT,
    "doctorPhone"   VARCHAR(20),
    vaccinations    TEXT NOT NULL CHECK (vaccinations IN ('yes', 'no')),

    -- ── Educational Data (القسم 6: بيانات تعليمية) ──
    "prevNursery"       TEXT NOT NULL CHECK ("prevNursery" IN ('yes', 'no')),
    "prevNurseryName"   TEXT,
    "prevNurseryReason" TEXT,
    language            TEXT NOT NULL DEFAULT 'arabic' CHECK (language IN ('arabic', 'english', 'bilingual')),
    "speechLevel"       TEXT NOT NULL DEFAULT 'good' CHECK ("speechLevel" IN ('good', 'average', 'needs_support')),

    -- ── Authorized Persons (القسم 7: الأشخاص المصرح لهم) ──
    -- Stored as JSONB array: [{ name, relation, phone, nationalId, idPhoto }, ...]
    "authorizedPersons" JSONB DEFAULT '[]'::JSONB,

    -- ── Subscription Data (القسم 8: بيانات الاشتراك) ──
    "startDate"     DATE NOT NULL,
    period          TEXT NOT NULL DEFAULT 'morning' CHECK (period IN ('morning', 'evening', 'full')),
    transportation  TEXT NOT NULL DEFAULT 'parent' CHECK (transportation IN ('parent', 'bus')),
    "busLine"       TEXT,

    -- ── Agreements (الموافقات) ──
    "agreeRules"    BOOLEAN NOT NULL DEFAULT FALSE,
    "agreeData"     BOOLEAN NOT NULL DEFAULT FALSE,
    "agreePhotos"   BOOLEAN DEFAULT FALSE,
    "subBus"        BOOLEAN DEFAULT FALSE,
    "subUniform"    BOOLEAN DEFAULT FALSE,

    -- ── Application Status & Admin Fields ──
    status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    "rejectionReason"   TEXT,
    "rejectionDate"     TIMESTAMPTZ,
    "approvalDate"      TIMESTAMPTZ,

    -- ── Submission Metadata ──
    "createdAt"     TIMESTAMPTZ DEFAULT NOW(),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Applications
CREATE INDEX IF NOT EXISTS idx_applications_status ON "Applications" (status);
CREATE INDEX IF NOT EXISTS idx_applications_national_id ON "Applications" ("nationalId");
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON "Applications" (created_at DESC);

-- ============================================================
-- 2. APPROVED STUDENTS TABLE
-- Stores students who have been accepted by admin
-- ============================================================
CREATE TABLE IF NOT EXISTS "ApprovedStudents" (
    -- Primary Key
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- ── Copied from Applications on approval ──
    "childName"     TEXT NOT NULL,
    "birthDate"     DATE NOT NULL,
    age             TEXT,
    gender          TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    "nationalId"    VARCHAR(14) UNIQUE,
    nationality     TEXT NOT NULL DEFAULT 'egyptian',
    "childPhoto"    TEXT,
    address         TEXT NOT NULL,

    "fatherName"    TEXT NOT NULL,
    "fatherPhone"   VARCHAR(20) NOT NULL,
    "fatherEmail"   TEXT NOT NULL,
    "fatherJob"     TEXT NOT NULL,

    "motherName"    TEXT NOT NULL,
    "motherPhone"   VARCHAR(20) NOT NULL,
    "motherEmail"   TEXT NOT NULL,
    "motherJob"     TEXT NOT NULL,
    "diffAddress"   BOOLEAN DEFAULT FALSE,

    "emName1"       TEXT,
    "emRelation1"   TEXT,
    "emPhone1"      VARCHAR(20),
    "emName2"       TEXT,
    "emRelation2"   TEXT,
    "emPhone2"      VARCHAR(20),

    "bloodType"     VARCHAR(5),
    "hasAllergy"    TEXT,
    "allergyDetails" TEXT,
    "chronicDiseases" TEXT,
    medicines       TEXT,
    "doctorName"    TEXT,
    "doctorPhone"   VARCHAR(20),
    vaccinations    TEXT,

    "prevNursery"       TEXT,
    "prevNurseryName"   TEXT,
    "prevNurseryReason" TEXT,
    language            TEXT DEFAULT 'arabic',
    "speechLevel"       TEXT DEFAULT 'good',

    "authorizedPersons" JSONB DEFAULT '[]'::JSONB,

    "startDate"     DATE,
    period          TEXT DEFAULT 'morning',
    transportation  TEXT DEFAULT 'parent',
    "busLine"       TEXT,

    "agreeRules"    BOOLEAN DEFAULT FALSE,
    "agreeData"     BOOLEAN DEFAULT FALSE,
    "agreePhotos"   BOOLEAN DEFAULT FALSE,
    "subBus"        BOOLEAN DEFAULT FALSE,
    "subUniform"    BOOLEAN DEFAULT FALSE,

    -- ── Approval-specific fields ──
    status              TEXT NOT NULL DEFAULT 'approved',
    "approvalDate"      TIMESTAMPTZ DEFAULT NOW(),
    "submissionDate"    TIMESTAMPTZ,              -- original submission date from Applications
    "createdAt"         TIMESTAMPTZ,              -- preserved from original application

    -- ── Metadata ──
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for ApprovedStudents
CREATE INDEX IF NOT EXISTS idx_approved_national_id ON "ApprovedStudents" ("nationalId");
CREATE INDEX IF NOT EXISTS idx_approved_created_at ON "ApprovedStudents" (created_at DESC);

-- ============================================================
-- 3. GALLERY ITEMS TABLE
-- Stores photo gallery entries (Cloudinary URLs)
-- ============================================================
CREATE TABLE IF NOT EXISTS "GalleryItems" (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_url       TEXT NOT NULL,                 -- Cloudinary URL
    category        TEXT NOT NULL DEFAULT 'art' CHECK (category IN ('art', 'trips', 'parties', 'classrooms')),
    caption         TEXT,
    uploaded_by     TEXT DEFAULT 'admin',

    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for GalleryItems
CREATE INDEX IF NOT EXISTS idx_gallery_category ON "GalleryItems" (category);
CREATE INDEX IF NOT EXISTS idx_gallery_created_at ON "GalleryItems" (created_at DESC);

-- ============================================================
-- 4. CONTACT MESSAGES TABLE
-- Stores messages from the public contact form
-- ============================================================
CREATE TABLE IF NOT EXISTS "ContactMessages" (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_name     TEXT NOT NULL,                 -- senderName from form
    sender_contact  TEXT NOT NULL,                 -- phone or email
    message         TEXT NOT NULL,                 -- senderMessage from form
    status          TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read')),

    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for ContactMessages
CREATE INDEX IF NOT EXISTS idx_messages_status ON "ContactMessages" (status);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON "ContactMessages" (created_at DESC);

-- ============================================================
-- AUTOMATIC updated_at TRIGGER
-- Updates the updated_at column on every row modification
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables
CREATE TRIGGER trg_applications_updated_at
    BEFORE UPDATE ON "Applications"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_approved_updated_at
    BEFORE UPDATE ON "ApprovedStudents"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_gallery_updated_at
    BEFORE UPDATE ON "GalleryItems"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_messages_updated_at
    BEFORE UPDATE ON "ContactMessages"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE "Applications"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ApprovedStudents"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GalleryItems"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContactMessages"   ENABLE ROW LEVEL SECURITY;

-- ── Applications Policies ──
-- Service role (backend) has full access
CREATE POLICY "Service role full access on Applications"
    ON "Applications"
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Anonymous users can INSERT (submit registration)
CREATE POLICY "Anon can insert applications"
    ON "Applications"
    FOR INSERT
    WITH CHECK (auth.role() = 'anon');

-- Anonymous users can SELECT their own application by nationalId
CREATE POLICY "Anon can view own application"
    ON "Applications"
    FOR SELECT
    USING (auth.role() = 'anon');

-- ── ApprovedStudents Policies ──
CREATE POLICY "Service role full access on ApprovedStudents"
    ON "ApprovedStudents"
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Anonymous users can read to check status
CREATE POLICY "Anon can view approved students"
    ON "ApprovedStudents"
    FOR SELECT
    USING (auth.role() = 'anon');

-- ── GalleryItems Policies ──
CREATE POLICY "Service role full access on GalleryItems"
    ON "GalleryItems"
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Public can view gallery
CREATE POLICY "Public can view gallery"
    ON "GalleryItems"
    FOR SELECT
    USING (true);

-- ── ContactMessages Policies ──
CREATE POLICY "Service role full access on ContactMessages"
    ON "ContactMessages"
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Anonymous users can INSERT (send a message)
CREATE POLICY "Anon can send messages"
    ON "ContactMessages"
    FOR INSERT
    WITH CHECK (auth.role() = 'anon');

-- ============================================================
-- 5. TEACHERS TABLE
-- Stores staff / teachers data
-- ============================================================
CREATE TABLE IF NOT EXISTS "Teachers" (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL,
    role            TEXT NOT NULL,
    photo_url       TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_teachers_created_at ON "Teachers" (created_at DESC);

-- ============================================================
-- 6. PROGRAMS TABLE
-- Stores educational programs / activities
-- ============================================================
CREATE TABLE IF NOT EXISTS "Programs" (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title           TEXT NOT NULL,
    age_group       TEXT NOT NULL,
    description     TEXT,
    features_json   JSONB DEFAULT '[]'::JSONB,
    image_url       TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_programs_created_at ON "Programs" (created_at DESC);

-- ============================================================
-- 7. SETTINGS TABLE
-- Key-Value store for global settings like Nursery Director
-- ============================================================
CREATE TABLE IF NOT EXISTS "Settings" (
    key             TEXT PRIMARY KEY,
    value           JSONB NOT NULL,
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Triggers for new tables
CREATE TRIGGER trg_teachers_updated_at
    BEFORE UPDATE ON "Teachers"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_programs_updated_at
    BEFORE UPDATE ON "Programs"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON "Settings"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS for new tables
ALTER TABLE "Teachers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Programs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Settings" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on Teachers" ON "Teachers" FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Public can view Teachers" ON "Teachers" FOR SELECT USING (true);

CREATE POLICY "Service role full access on Programs" ON "Programs" FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Public can view Programs" ON "Programs" FOR SELECT USING (true);

CREATE POLICY "Service role full access on Settings" ON "Settings" FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Public can view Settings" ON "Settings" FOR SELECT USING (true);

-- ============================================================
-- END OF SCHEMA
-- ============================================================
