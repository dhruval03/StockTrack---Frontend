'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const route = token && user
      ? `/app/${user.role?.toLowerCase()}/dashboard`
      : '/public/login';

    router.replace(route);
  }, [router]);

  return null;
}
