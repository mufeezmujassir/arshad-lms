import 'reflect-metadata';
import { strict as assert } from 'node:assert';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from '../dist/src/app.module';
const base='http://127.0.0.1:4102/api/v1';
async function main(){
 process.env.PUBLIC_API_URL=base;
 const app=await NestFactory.create(AppModule,{logger:false});app.use(cookieParser());app.enableCors({origin:'http://localhost:3000',credentials:true});app.setGlobalPrefix('api/v1');app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));await app.listen(4102,'127.0.0.1');
 async function call(path:string,method='GET',body?:object,cookie?:string){const response=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});const data=await response.json().catch(()=>null);return {status:response.status,data,cookie:response.headers.get('set-cookie')?.split(';')[0]}}
 try{
  const admin=(await call('/auth/login','POST',{email:'test-admin@example.invalid',password:'TemporaryTestOnly!1234'})).cookie!;
  const suffix=Date.now();const a=(await call('/organizations','POST',{name:`North ${suffix}`},admin)).data;const b=(await call('/organizations','POST',{name:`South ${suffix}`},admin)).data;assert.ok(a.id&&b.id);
  const ua=await call('/users','POST',{name:'North administrator',email:`north-${suffix}@example.invalid`,password:'TemporaryNorth!1234',role:'ORG_ADMIN',organizationId:a.id},admin);assert.equal(ua.status,201,JSON.stringify(ua.data));
  const ub=await call('/users','POST',{name:'South administrator',email:`south-${suffix}@example.invalid`,password:'TemporarySouth!1234',role:'ORG_ADMIN',organizationId:b.id},admin);assert.equal(ub.status,201);
  const ca=(await call('/auth/login','POST',{email:`north-${suffix}@example.invalid`,password:'TemporaryNorth!1234'})).cookie!;const cb=(await call('/auth/login','POST',{email:`south-${suffix}@example.invalid`,password:'TemporarySouth!1234'})).cookie!;
  const ea=await call('/employees','POST',{number:`N-${suffix}`,fullName:'North Employee',identityNumber:`NID-${suffix}`,phone:'0000000000',joiningDate:'2026-12-16'},ca);assert.equal(ea.status,201,JSON.stringify(ea.data));
  const eb=await call('/employees','POST',{number:`S-${suffix}`,fullName:'South Employee',identityNumber:`SID-${suffix}`,phone:'0000000000',joiningDate:'2026-12-16'},cb);assert.equal(eb.status,201);
  const listA=await call('/employees','GET',undefined,ca);assert.deepEqual(listA.data.map((x:any)=>x.id),[ea.data.id]);assert.equal((await call(`/employees/${eb.data.id}`,'GET',undefined,ca)).status,403);
  assert.equal((await call('/sessions','POST',{moduleId:1,title:'Invalid cross tenant session',startsAt:'2026-12-17T09:00:00Z',endsAt:'2026-12-17T10:00:00Z',employeeIds:[eb.data.id]},ca)).status,403);
  const clientA=await call('/clients','POST',{name:`North Client ${suffix}`},ca);assert.equal(clientA.status,201);assert.equal((await call('/locations','POST',{clientId:clientA.data.id,name:'Wrong tenant site'},cb)).status,403);
  const locationA=await call('/locations','POST',{clientId:clientA.data.id,name:'North site'},ca);assert.equal(locationA.status,201,JSON.stringify(locationA.data));
  assert.equal((await call('/clients','GET',undefined,cb)).data.length,0);assert.equal((await call('/locations','GET',undefined,cb)).data.length,0);
  assert.equal((await call('/dashboard','GET',undefined,cb)).data.employees,1);
  assert.equal((await call('/users','GET',undefined,cb)).data.length,1);
  const sameNumber=await call('/employees','POST',{number:`N-${suffix}`,fullName:'South employee with same local number',identityNumber:`NID-${suffix}`,phone:'0000000000',joiningDate:'2026-12-16'},cb);assert.equal(sameNumber.status,201,JSON.stringify(sameNumber.data));
  const sameClientName=await call('/clients','POST',{name:`North Client ${suffix}`},cb);assert.equal(sameClientName.status,201,JSON.stringify(sameClientName.data));
  const report=await fetch(`${base}/reports/employees?format=xlsx`,{headers:{Cookie:cb}});assert.equal(report.status,200);
  const quizA=await call('/quizzes','POST',{moduleId:1,title:'North quiz',durationMinutes:10,passMark:70,maxAttempts:2,questions:[{type:'TRUE_FALSE',prompt:'North?',points:1,correctAnswer:true}]},ca);assert.equal(quizA.status,201,JSON.stringify(quizA.data));assert.equal((await call('/quizzes','GET',undefined,cb)).data.length,0);assert.equal((await call(`/quizzes/${quizA.data.id}/publish`,'POST',undefined,cb)).status,403);
  const checklistA=await call('/checklists/1','PATCH',{name:'Approved North checklist',moduleId:1,passingThreshold:80,criteria:['Criterion one','Criterion two']},ca);assert.equal(checklistA.status,200,JSON.stringify(checklistA.data));
  const ownChecklists=await call('/checklists','GET',undefined,ca);const otherChecklists=await call('/checklists','GET',undefined,cb);assert.equal(ownChecklists.data.find((x:any)=>x.id===1).name,'Approved North checklist');assert.equal(otherChecklists.data.find((x:any)=>x.id===1).approved,false);
  const auditA=await call('/audit-logs','GET',undefined,ca);const auditB=await call('/audit-logs','GET',undefined,cb);assert.ok(auditA.data.some((x:any)=>x.entityId===quizA.data.id));assert.ok(!auditB.data.some((x:any)=>x.entityId===quizA.data.id));
  const signed=await call('/files/upload-url','POST',{mimeType:'application/pdf',size:8},ca);assert.equal(signed.status,201);const uploaded=await fetch(signed.data.url,{method:'PUT',headers:{Cookie:ca,'Content-Type':'application/pdf'},body:Buffer.from('%PDF-1.4')});assert.equal(uploaded.status,200,await uploaded.text());
  const material=await call('/materials','POST',{moduleId:1,title:'North file',objectKey:signed.data.key,mimeType:'application/pdf',size:8},ca);assert.equal(material.status,201,JSON.stringify(material.data));assert.equal((await call('/materials','GET',undefined,cb)).data.length,0);assert.equal((await call(`/files?key=${encodeURIComponent(signed.data.key)}`,'GET',undefined,cb)).status,403);const privateFile=await fetch(`${base}/files/content?key=${encodeURIComponent(signed.data.key)}`,{headers:{Cookie:cb}});assert.equal(privateFile.status,403);
  console.log('Tenancy smoke passed: organization ownership, staff isolation, training isolation, local upload and private media');
 }finally{await app.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
