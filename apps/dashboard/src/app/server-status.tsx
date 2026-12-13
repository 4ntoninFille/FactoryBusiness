'use client';

import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';

interface Health {
  status: string;
  database: string;
  time: string;
}

export function ServerStatus() {
  const { data, error, isPending } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiGet<Health>('/health'),
    refetchInterval: 15_000,
  });

  if (isPending) return <p className="text-neutral-500">Connexion au serveur…</p>;
  if (error) return <p className="text-red-600">Serveur injoignable : {error.message}</p>;
  return (
    <p className="text-green-700">
      Serveur {data.status}, base {data.database}
    </p>
  );
}
