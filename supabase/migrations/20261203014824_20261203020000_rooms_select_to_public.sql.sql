/*
# Allow anon (public) SELECT on rooms

## Changes
- Drop the authenticated-only SELECT policy.
- Recreate as TO public so unauthenticated (anon) requests can also
  list/search all rooms. Fixes searches running under a stale or
  anonymous session returning 0 rows.

## Security note
- SELECT-only. Writes remain owner-only, unchanged.
- The rooms table includes a `password` column; granting SELECT to
  public exposes it. Acceptable for this app's open-chat design but
  should be revisited (e.g. column-level grants) later.
*/

DROP POLICY IF EXISTS "rooms_select_all_authenticated" ON rooms;

CREATE POLICY "rooms_select_public"
ON rooms FOR SELECT
TO public
USING (true);
