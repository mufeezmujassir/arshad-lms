'use client';

import { useEffect, useState } from 'react';
import { Shell, useUser } from '@/components/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';

const roles = ['ADMIN', 'ORG_ADMIN', 'HR', 'TRAINING_MANAGER', 'OPERATIONS_MANAGER', 'TRAINER'];
type Account = { id: string; name: string; email: string; role: string; active: boolean };

export default function Users() {
  const { user } = useUser();
  const [rows, setRows] = useState<Account[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('HR');
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    api<Account[]>('/users').then(setRows).catch((e) => setError(e.message));
  }, [refresh]);

  if (!user) return <p className="p-8">Loading...</p>;

  const allowedRoles = roles.filter((value) => user.role === 'ADMIN' || !['ADMIN', 'ORG_ADMIN'].includes(value));

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await api('/users', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });
      setName(''); setEmail(''); setPassword(''); setRole('HR'); setRefresh((value) => value + 1);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create account'); }
  }

  async function change(id: string, newRole: string) {
    try { await api(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role: newRole }) }); setRefresh((value) => value + 1); }
    catch (e) { setError(e instanceof Error ? e.message : 'Role change failed'); }
  }

  async function deactivate(id: string) {
    try { await api(`/users/${id}/deactivate`, { method: 'PATCH' }); setRefresh((value) => value + 1); }
    catch (e) { setError(e instanceof Error ? e.message : 'Deactivation failed'); }
  }

  async function reactivate(id: string) {
    try { await api(`/users/${id}/reactivate`, { method: 'PATCH' }); setRefresh((value) => value + 1); }
    catch (e) { setError(e instanceof Error ? e.message : 'Reactivation failed'); }
  }

  return <Shell user={user}>
    <h1 className="mb-2 text-3xl font-bold">Users and roles</h1>
    <p className="mb-7 text-slate-500">Create and manage staff accounts. Organization admins are automatically scoped to their organization.</p>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
    <Card className="mb-6"><CardHeader><CardTitle>Create account</CardTitle></CardHeader><CardContent>
      <form onSubmit={create} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input placeholder="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Initial password (12+ characters)" type="password" minLength={12} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <label className="text-sm font-medium">Role<select className="mt-2 h-10 w-full rounded-md border px-3" value={role} onChange={(e) => setRole(e.target.value)}>{allowedRoles.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select></label>
        <Button>Create account</Button>
      </form>
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Accounts</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-slate-500"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-b"><td className="p-3">{row.name}</td><td className="p-3">{row.email}</td><td className="p-3"><select aria-label={`Role for ${row.name}`} className="rounded border p-2" value={row.role} disabled={row.id === user.id} onChange={(e) => change(row.id, e.target.value)}>{allowedRoles.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select></td><td className="p-3"><Badge>{row.active ? 'Active' : 'Inactive'}</Badge></td><td className="p-3">{row.id !== user.id && (row.active ? <Button size="sm" variant="destructive" onClick={() => deactivate(row.id)}>Deactivate</Button> : <Button size="sm" onClick={() => reactivate(row.id)}>Reactivate</Button>)}</td></tr>)}</tbody></table></div></CardContent></Card>
  </Shell>;
}
