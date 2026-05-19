-- ============================================================
-- Synapse — Initial Database Schema
-- Apply this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- Enable UUID extension (should already be enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT        NOT NULL UNIQUE,
    password_hash TEXT        NOT NULL,
    display_name  TEXT,
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active     BOOLEAN     NOT NULL DEFAULT TRUE
);

-- ============================================================
-- 2. GROUPS
-- ============================================================
CREATE TABLE IF NOT EXISTS groups (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT        NOT NULL,
    description TEXT,
    created_by  UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 3. GROUP_MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS group_members (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id   UUID        NOT NULL REFERENCES groups(id)  ON DELETE CASCADE,
    user_id    UUID        NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
    role       TEXT        NOT NULL CHECK (role IN ('owner','editor','viewer')),
    joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (group_id, user_id)
);

-- ============================================================
-- 4. NOTES
-- ============================================================
CREATE TABLE IF NOT EXISTS notes (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    title       TEXT        NOT NULL,
    content     TEXT,
    owner_id    UUID        NOT NULL REFERENCES users(id)  ON DELETE RESTRICT,
    group_id    UUID                 REFERENCES groups(id) ON DELETE CASCADE,
    is_pinned   BOOLEAN     NOT NULL DEFAULT FALSE,
    is_archived BOOLEAN     NOT NULL DEFAULT FALSE,
    energy_tag  TEXT                 CHECK (energy_tag IN ('high_effort','quick_win','deep_focus','low_effort')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 5. NOTE_VERSIONS (audit trail)
-- ============================================================
CREATE TABLE IF NOT EXISTS note_versions (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    note_id          UUID        NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    changed_by       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    content_snapshot TEXT,
    changed_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 6. TAGS
-- ============================================================
CREATE TABLE IF NOT EXISTS tags (
    id        UUID  PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT  NOT NULL,
    color_hex TEXT,
    owner_id  UUID  NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- 7. NOTE_TAGS (junction)
-- ============================================================
CREATE TABLE IF NOT EXISTS note_tags (
    note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    tag_id  UUID NOT NULL REFERENCES tags(id)  ON DELETE CASCADE,
    PRIMARY KEY (note_id, tag_id)
);

-- ============================================================
-- 8. REMINDERS
-- ============================================================
CREATE TABLE IF NOT EXISTS reminders (
    id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    title                 TEXT        NOT NULL,
    description           TEXT,
    owner_id              UUID        NOT NULL REFERENCES users(id)    ON DELETE RESTRICT,
    group_id              UUID                 REFERENCES groups(id)   ON DELETE CASCADE,
    linked_note_id        UUID                 REFERENCES notes(id)    ON DELETE SET NULL,
    due_at                TIMESTAMPTZ NOT NULL,
    recurrence_rule       TEXT,
    is_completed          BOOLEAN     NOT NULL DEFAULT FALSE,
    completed_at          TIMESTAMPTZ,
    chain_next_reminder_id UUID                REFERENCES reminders(id) ON DELETE SET NULL,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 9. REMINDER_NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS reminder_notifications (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    reminder_id UUID        NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
    channel     TEXT        NOT NULL CHECK (channel IN ('in_app','email','sms')),
    sent_at     TIMESTAMPTZ,
    status      TEXT        NOT NULL CHECK (status IN ('pending','sent','failed'))
);

-- ============================================================
-- 10. ACTIVITY_FEED
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_feed (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID        NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    actor_id    UUID        NOT NULL REFERENCES users(id)  ON DELETE RESTRICT,
    action_type TEXT        NOT NULL,
    entity_id   UUID,
    entity_type TEXT        CHECK (entity_type IN ('note','reminder')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_notes_owner_id   ON notes(owner_id);
CREATE INDEX IF NOT EXISTS idx_notes_group_id   ON notes(group_id);
CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_reminders_owner_id  ON reminders(owner_id);
CREATE INDEX IF NOT EXISTS idx_reminders_due_at    ON reminders(due_at);
CREATE INDEX IF NOT EXISTS idx_reminders_group_id  ON reminders(group_id);

CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id  ON group_members(user_id);

CREATE INDEX IF NOT EXISTS idx_activity_feed_group_created ON activity_feed(group_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_note_versions_note_changed  ON note_versions(note_id, changed_at DESC);

-- ============================================================
-- TRIGGERS — auto-update notes.updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_set_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE notes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders         ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members     ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_feed     ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_versions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags              ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_tags         ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminder_notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: is the current user a member of a group?
CREATE OR REPLACE FUNCTION is_group_member(gid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members
    WHERE group_id = gid AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: is the current user the owner of a group?
CREATE OR REPLACE FUNCTION is_group_owner(gid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members
    WHERE group_id = gid AND user_id = auth.uid() AND role = 'owner'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- --- NOTES ---
CREATE POLICY notes_select ON notes FOR SELECT
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_member(group_id))
  );

CREATE POLICY notes_insert ON notes FOR INSERT
  WITH CHECK (
    owner_id = auth.uid()
  );

CREATE POLICY notes_update ON notes FOR UPDATE
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_member(group_id))
  );

CREATE POLICY notes_delete ON notes FOR DELETE
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_owner(group_id))
  );

-- --- REMINDERS ---
CREATE POLICY reminders_select ON reminders FOR SELECT
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_member(group_id))
  );

CREATE POLICY reminders_insert ON reminders FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY reminders_update ON reminders FOR UPDATE
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_member(group_id))
  );

CREATE POLICY reminders_delete ON reminders FOR DELETE
  USING (
    owner_id = auth.uid()
    OR (group_id IS NOT NULL AND is_group_owner(group_id))
  );

-- --- GROUP_MEMBERS ---
CREATE POLICY group_members_select ON group_members FOR SELECT
  USING (
    user_id = auth.uid()
    OR is_group_owner(group_id)
  );

CREATE POLICY group_members_insert ON group_members FOR INSERT
  WITH CHECK (is_group_owner(group_id));

CREATE POLICY group_members_delete ON group_members FOR DELETE
  USING (is_group_owner(group_id));

-- --- ACTIVITY_FEED ---
CREATE POLICY activity_feed_select ON activity_feed FOR SELECT
  USING (is_group_member(group_id));

CREATE POLICY activity_feed_insert ON activity_feed FOR INSERT
  WITH CHECK (is_group_member(group_id));

-- --- NOTE_VERSIONS ---
CREATE POLICY note_versions_select ON note_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM notes n
      WHERE n.id = note_id
        AND (n.owner_id = auth.uid() OR (n.group_id IS NOT NULL AND is_group_member(n.group_id)))
    )
  );

-- --- TAGS ---
CREATE POLICY tags_all ON tags FOR ALL USING (owner_id = auth.uid());

-- --- NOTE_TAGS ---
CREATE POLICY note_tags_all ON note_tags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM notes n
      WHERE n.id = note_id
        AND (n.owner_id = auth.uid() OR (n.group_id IS NOT NULL AND is_group_member(n.group_id)))
    )
  );

-- --- REMINDER_NOTIFICATIONS ---
CREATE POLICY rn_select ON reminder_notifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM reminders r
      WHERE r.id = reminder_id AND r.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Supabase Realtime — enable for activity_feed
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE activity_feed;

-- ============================================================
-- Done ✓
-- ============================================================
