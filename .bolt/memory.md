# Project memory

## Product intent & audience

- Real-time chat application with room-based messaging and image uploads.
- Korean-language product (UI labels, role names in Korean: 방장/부방장); tab names "내 채팅" (ChatTab) and "오픈채팅 찾기" (DiscoverTab).
- Room creators and designated moderators manage participants.
- Password reset feature added for unauthenticated users who forgot credentials.

## Brand personality & voice

- Production-quality, polished UI; explicitly "beautiful, not cookie cutter."
- Existing dark theme must be preserved across all new features.
- User communicates in Korean; code/UI labels in Korean where user-facing.

## Visual design & UX direction

- Dark UI aesthetic already established; new components must match it.
- Tailwind CSS + Lucide React icons only; no extra UI/icon packages.
- Path alias `@/` → `src/` for all project module imports; avoid deep relative paths.
- React hooks expected; JSX syntax.
- Login screen: "비밀번호 재설정" link shown below password input field (login mode only).
- Password reset modal: dark-themed, matches existing modal style (e.g., JoinPasswordModal); fields 이메일, 닉네임, 새 비밀번호 (6자 이상); "비밀번호 변경" submit; success state shows completion screen in modal.
- Error messages use unified text to avoid leaking account existence: "이메일 또는 닉네임이 일치하지 않습니다".
- Debug aids (temporary) placed as small text directly below search inputs; errors shown in red.

## Decisions, constraints & rationale

- Supabase used for auth and database; `persistSession: true` for auto-login — logout only via explicit button (profile/settings tab).
- Room roles enforced at DB level via RLS, not just UI: vice-host cannot edit room info or kick hosts/other vice-hosts; DB rejects such attempts.
- `room_members` table holds role field linked to host/vice-host/member logic.
- `profiles` table stores nickname; `auth.users` stores email — must join/verify both server-side.
- Kicked users removed from member list in real-time and auto-exited immediately.
- Existing login/signup, real-time messaging, image-upload logic must never be broken when adding features.
- Room title edits reflect immediately in chat header via update callback.
- Password reset via Supabase Edge Function (service-role key); Edge Function verifies email↔nickname match, updates password via Admin API. Min length 6 (client + server). Unified error message prevents enumeration.
- Room search: both ChatTab and DiscoverTab query DB directly. Debugging a bug where '강아지' room not findable from other accounts — room confirmed to exist in DB (created Nov 27).
- `rooms` table SELECT RLS: all old SELECT policies dropped; single new policy `rooms_select_all_authenticated` with `USING (true)` for all authenticated users — guarantees all logged-in users can see every room.
- Temporary debug text below both search inputs shows searchRooms result count (`[디버그] "강아지" 검색 결과: N개 방`) or red Supabase error; to be removed after diagnosis. Diagnostic split: count>0 but list empty → rendering issue; 0 → session/RLS issue; red error → relay message.
- Build issue encountered: JSX fragment closing tags (`</>`) corrupted during edits — verify tag integrity after file modifications.

## Open questions & assumptions

- Exact `room_members` schema/migration details inferred; column names not fully confirmed.
- Room cover image storage (Supabase Storage bucket name) assumed but not explicitly named.
- Whether vice-host can see room settings menu inferred as fully hidden for non-hosts.
- Edge Function deployment URL/name not confirmed; assumed deployed to project's Supabase instance.
- Password reset is instant (no email verification/OTP) per explicit user request; security tradeoff noted but not enforced.
- Root cause of the '강아지' room search failure not yet identified — awaiting user's debug output (count vs. error) to distinguish rendering vs. permission vs. query issues.