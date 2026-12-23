# Meeting Center rollback

Production baseline: a21da789196efaa85972c88beeb32bd494177fa7. Backup branch: backup/pre-meeting-center-20261223.

First disable the Meeting Center frontend by reverting only the approved Meeting Center deployment changes, preserving unrelated production changes. Do not force push. Verify existing login and three portals.

Database rollback is intentionally non-destructive: retain all five tables and the private bucket; revoke authenticated access to the five Meeting Center tables and remove only the two Meeting Center storage policies in a transaction after owner approval. Do not execute automatically. This blocks ordinary client access, not privileged service roles. Existing member and private content tables must remain unchanged.

```sql
begin;
revoke select, insert, update on public.titan_meetings, public.titan_meeting_attendees, public.titan_meeting_minutes, public.titan_meeting_actions, public.titan_meeting_attachments from authenticated;
drop policy if exists titan_meeting_storage_read on storage.objects;
drop policy if exists titan_meeting_storage_insert on storage.objects;
commit;
```

Restore access only after review using the original grants and storage policies from the recorded migrations. No full database backup is available on the current plan. Never drop tables or delete storage objects without separate approval and verified export. Runtime and restore testing remain pending.
