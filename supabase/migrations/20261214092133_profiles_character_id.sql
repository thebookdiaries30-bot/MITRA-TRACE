/*
# Add character preference to profiles

1. Purpose
   Stores the user's selected companion character (mitra, mira or none) so the choice is
   consistent across the entire application, per the character-consistency requirement.

2. Modified tables
   - profiles: adds `character_id text NOT NULL DEFAULT 'mitra'` with a check constraint.

3. Security changes
   - None (column-level access is already covered by the existing owner-scoped grants).
*/

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'character_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN character_id text NOT NULL DEFAULT 'mitra'
      CHECK (character_id IN ('mitra','mira','none'));
  END IF;
END $$;