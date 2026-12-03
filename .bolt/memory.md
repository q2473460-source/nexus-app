# Project memory

## Product intent & audience

- Real-time chat application with room-based messaging and image uploads.
- Korean-language product (UI labels, role names in Korean: 방장/부방장); tab names "내 채팅" (ChatTab) and "오픈채팅 찾기" (DiscoverTab).
- Room creators and designated moderators manage participants.
- Password reset feature for unauthenticated users who forgot credentials.
- App uses custom login flow; concern raised that DB requests may carry anon privileges rather than authenticated.

## Brand personality & voice

- Production-quality, polished UI; explicitly "beautiful, not cookie cutter."
- Existing dark theme must be preserved across all new features.
- User communicates in Korean; code/UI labels in Korean where user-facing.

## Visual design & UX direction

- Dark UI aesthetic already established; new components must match it.
- Tailwind CSS + Lucide React icons only; no extra UI/icon packages.
- Path alias `@/` → `src/` for all project module imports; avoid deep relative paths.
- React hooks expected; JSX syntax.
- Login screen: "비밀번호 재설정" link below password input (login mode only).
- Password reset modal: dark-themed, matches existing modal style (e.g., JoinPasswordModal); fields 이메일, 닉네임, 새 비밀번호 (6자 이상); "비밀번호 변경" submit; success shows completion screen in modal.
- Unified error text to avoid account enumeration: "이메일 또는 닉네임이 일치하지 않습니다".
- Debug aids (temporary) placed as small text below search inputs; errors shown in red.

## Decisions, constraints & rationale

- Supabase used for auth and database; `persistSession: true` for auto-login — logout only via explicit button (profile/settings tab).
- Room roles enforced at DB level via RLS, not just UI: vice-host cannot edit room info or kick hosts/other vice-hosts.
- `room_members` table holds role field; `profiles` stores nickname; `auth.users` stores email — join/verify both server-side.
- Kicked users removed from member list in real-time and auto-exited immediately.
- Existing login/signup, real-time messaging, image-upload logic must never break when adding features.
- Room title edits reflect immediately in chat header via update callback.
- Password reset via Supabase Edge Function (service-role key); verifies email↔nickname match, updates password via Admin API. Min length 6 (client + server). Unified error message prevents enumeration.
- Room search: both ChatTab and DiscoverTab query DB directly.
- `rooms` SELECT RLS evolution: originally all policies replaced with single `rooms_select_all_authenticated` (`USING (true)`, TO `authenticated`); that still returned 0 results after re-login, so policy TO was changed to `public` (anon included) — anyone can now read room list/search regardless of session. Write/entry permissions remain login-gated.
- Security tradeoff acknowledged: anon users can read full room rows including password column (needed for showing password-protected badge). Improvement option offered: exclude password column from read via a view or separate policy. Not yet requested/implemented.
- Temporary debug text below search inputs shows searchRooms result count (`[디버그] "강아지" 검색 결과: N개 방`) or red Supabase error; to be removed after diagnosis.
- Build issue: JSX fragment closing tags (`</>`) corrupted during edits — verify tag integrity after file modifications.

## Open questions & assumptions

- Exact `room_members` schema/migration details inferred; column names not fully confirmed.
- Room cover image storage (Supabase Storage bucket name) assumed but not confirmed.
- Whether vice-host can see room settings menu inferred as fully hidden for non-hosts.
- Edge Function deployment URL/name not confirmed.
- Password reset is instant (no email verification/OTP) per explicit user request; security tradeoff noted.
- Custom login flow may genuinely produce anon-context DB requests; root cause of '강아지' search failure treated as RLS TO scope, fixed via `public` — awaiting user confirmation that search now works before removing debug aids.
- Whether user wants the password-column exposure hardening is undecided.