'use client';

import { useEffect, useState } from 'react';
import { getAuth, logout } from '@/app/utils/auth';

export default function ManagerDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const { user, token } = getAuth();

    if (!token || !user || user.role !== 'MANAGER') {
      logout();
    } else {
      setUser(user);
    }
  }, []);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome, {user.name} (Manager)</h1>
    </div>
  );
}
