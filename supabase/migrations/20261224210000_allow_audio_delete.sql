-- Ohne diese Regel bleiben Aufnahmen beim Löschen unbemerkt im Speicher liegen
create policy "Users can delete their own audio"
  on storage.objects for delete
  using (
    bucket_id = 'voice-notes'
    and (auth.uid())::text = (storage.foldername(name))[1]
  );
