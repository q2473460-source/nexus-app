import { supabase, type Room } from '@/lib/supabase';

export type SearchResult = {
  rooms: Room[];
  error: string | null;
};

export async function searchRoomsByTitle(query: string): Promise<SearchResult> {
  const q = query.trim();
  if (!q) return { rooms: [], error: null };
  const { data, error } = await supabase
    .from('rooms')
    .select('id, title, description, cover_url, password, owner_id, created_at')
    .ilike('title', `%${q}%`)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) {
    console.error('[searchRooms] 방 검색 실패:', error.message, error.details, error.hint);
    return { rooms: [], error: `${error.message}${error.details ? ` (${error.details})` : ''}` };
  }
  return { rooms: (data ?? []) as Room[], error: null };
}
