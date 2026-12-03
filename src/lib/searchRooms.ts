import { supabase, type Room } from '@/lib/supabase';

export async function searchRoomsByTitle(query: string): Promise<Room[]> {
  const q = query.trim();
  if (!q) return [];
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .ilike('title', `%${q}%`)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) {
    console.error('[searchRooms] 방 검색 실패:', error.message);
    return [];
  }
  return (data ?? []) as Room[];
}
