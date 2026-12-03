/*
# Rebuild rooms SELECT policy

## Changes
- Drop ALL existing SELECT policies on rooms.
- Create a single new policy allowing every authenticated user to
  read all rows (USING (true)).
- INSERT / UPDATE / DELETE policies remain untouched (owner-only).

## Security
- SELECT intentionally public among logged-in users (open chat discovery).
*/

DROP POLICY IF EXISTS "rooms_select" ON rooms;

CREATE POLICY "rooms_select_all_authenticated"
ON rooms FOR SELECT
TO authenticated
USING (true);
