export const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api/v1';
export async function api<T=unknown>(path:string,options:RequestInit={}):Promise<T>{
  if(path==='/modules')path='/training-modules';
  const response=await fetch(`${API}${path}`,{...options,credentials:'include',headers:{'Content-Type':'application/json',...options.headers},cache:'no-store'});
  if(!response.ok){let message='Request failed';try{const body=await response.json();message=Array.isArray(body.message)?body.message.join(', '):body.message||message;}catch{}throw new Error(message);}
  return response.json();
}
export type User={id:string;name:string;email:string;role:string;employeeId?:string;clientId?:string;organizationId?:string;organization?:{name:string};permissions?:string[]};
