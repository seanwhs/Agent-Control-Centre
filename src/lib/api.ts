import { useAuth } from '@clerk/react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Item, ItemInput, ItemPatch, Version } from './schemas';

function useApi() {
  const { getToken } = useAuth();
  return async <T,>(path: string, method = 'GET', body?: unknown): Promise<T> => {
    const res = await fetch(`/api/items${path}`, { method, headers:{ Authorization:`Bearer ${await getToken()}`, 'Content-Type':'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json) throw new Error(json?.error?.message ?? 'Request failed');
    return json.data as T;
  };
}
export function useVersions(id?: string) {
  const api = useApi();
  return useQuery({ queryKey:['items','versions',id], queryFn: () => api<Version[]>(`/${id}`), enabled: !!id });
}
export function useItems(q: string, kind: string, view: string) {
  const api = useApi(), qc = useQueryClient(), { userId } = useAuth();
  const done = (message: string) => ({
    onSuccess: () => { toast.success(message); return qc.invalidateQueries({ queryKey:['items'] }); },
    onError: (e: Error) => { toast.error(e.message); },
  });
  return {
    list: useInfiniteQuery({
      queryKey:['items',userId,q,kind,view], initialPageParam: 0,
      queryFn: ({ pageParam }) => api<Item[]>(`?${new URLSearchParams({ q, kind, view, offset: String(pageParam) })}`),
      getNextPageParam: (last, all) => last.length === 50 ? all.length * 50 : undefined,
    }),
    patch: useMutation({ mutationFn: ({ id, ...v }: ItemPatch & { id: string }) => api(`/${id}`,'PATCH', v), onSuccess: () => qc.invalidateQueries({ queryKey:['items'] }), onError: (e: Error) => { toast.error(e.message); } }),
    save: useMutation({ mutationFn: ({ id, ...v }: ItemInput & { id?: string }) => api(id ? `/${id}` : '', id ? 'PUT':'POST', v), ...done('Item saved') }),
    remove: useMutation({ mutationFn: (id: string) => api(`/${id}`,'DELETE'), ...done('Item deleted') }),
  };
}
