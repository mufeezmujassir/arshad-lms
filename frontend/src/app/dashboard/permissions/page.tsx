'use client';
import {useEffect,useState} from 'react';
import {api} from '@/lib/api';
import {Shell,useUser} from '@/components/dashboard-shell';
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card';
type Data={matrix:Record<string,string[]>;overrides:{role:string;feature:string;enabled:boolean}[]};
export default function Permissions(){
  const {user}=useUser();const[data,setData]=useState<Data|null>(null);const[error,setError]=useState('');const[busy,setBusy]=useState('');
  useEffect(()=>{api<Data>('/permissions').then(setData).catch(e=>setError(e.message))},[]);
  async function toggle(role:string,feature:string,enabled:boolean){setBusy(`${role}:${feature}`);setError('');try{await api('/permissions',{method:'PATCH',body:JSON.stringify({role,feature,enabled})});setData(await api<Data>('/permissions'))}catch(e){setError(e instanceof Error?e.message:'Could not save permission')}finally{setBusy('')}}
  if(!user)return <p className="p-8">Loading...</p>;
  return <Shell user={user}><h1 className="text-3xl font-bold mb-2">Role permissions</h1><p className="text-slate-500 mb-6">Turn off features for a role. Administrator access and the approved role boundaries are protected.</p>{error&&<p role="alert" className="p-4 bg-red-50 text-red-700 rounded-lg mb-4">{error}</p>}<Card><CardHeader><CardTitle>Feature access</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th className="text-left p-3">Feature</th>{['HR','TRAINING_MANAGER','OPERATIONS_MANAGER','TRAINER','EMPLOYEE','CLIENT'].map(r=><th key={r} className="p-3">{r.replaceAll('_',' ')}</th>)}</tr></thead><tbody>{Object.entries(data?.matrix||{}).filter(([f])=>!['permissions','settings','users','audit-logs','my-quiz-results'].includes(f)).map(([feature,roles])=><tr className="border-t" key={feature}><td className="p-3 capitalize">{feature.replaceAll('-',' ')}</td>{['HR','TRAINING_MANAGER','OPERATIONS_MANAGER','TRAINER','EMPLOYEE','CLIENT'].map(role=>{const available=roles.includes(role);const enabled=data?.overrides.find(o=>o.role===role&&o.feature===feature)?.enabled??true;return <td className="p-3 text-center" key={role}>{available?<input aria-label={`${feature} for ${role}`} type="checkbox" checked={enabled} disabled={busy!==''} onChange={e=>toggle(role,feature,e.target.checked)}/>:<span className="text-slate-300">—</span>}</td>})}</tr>)}</tbody></table></div></CardContent></Card></Shell>
}
