import { BadRequestException, Body, Controller, Get, Post, Put, Query, Req, Res } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createWriteStream } from 'fs';
import { mkdir, stat, unlink } from 'fs/promises';
import { join, resolve, dirname, sep } from 'path';
import { pipeline } from 'stream/promises';
import { Transform } from 'stream';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { Request, Response } from 'express';
import { PrismaService } from './prisma.service';
import { Actor, Roles, assertOrganization } from './security';
import { Role } from '@prisma/client';
import { featureRoles } from './features';
class UploadDto { @IsString() mimeType!:string; @IsInt() @Min(1) @Max(500_000_000) size!:number; }
const types=['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','video/mp4','video/webm'];
const root=resolve(process.env.LOCAL_MEDIA_DIR||join(process.cwd(),'storage'));
function filePath(key:string){if(!/^[a-z0-9-]+\/[a-z0-9-]+\/[a-f0-9-]{36}$/.test(key))throw new BadRequestException('Invalid file key');const path=resolve(root,key);if(!path.startsWith(root+sep))throw new BadRequestException('Invalid file path');return path;}
type FileRequest=Request&{actor:Actor};
@Controller('files')
export class FilesController {
 constructor(private db:PrismaService){}
 @Roles(Role.ADMIN,Role.ORG_ADMIN,Role.TRAINER,Role.EMPLOYEE,Role.HR,Role.TRAINING_MANAGER) @Post('upload-url') upload(@Body() dto:UploadDto,@Req() req:FileRequest){
   if(!types.includes(dto.mimeType))throw new BadRequestException('Unsupported file format');const key=`${req.actor.organizationId||'platform'}/${req.actor.id}/${randomUUID()}`;
   return {key,url:`${process.env.PUBLIC_API_URL||'http://localhost:4000/api/v1'}/files/content?key=${encodeURIComponent(key)}`,expiresIn:300};
 }
 @Put('content') async store(@Query('key') key:string,@Req() req:FileRequest){
   if(!key?.startsWith(`${req.actor.organizationId||'platform'}/${req.actor.id}/`))throw new BadRequestException('File owner mismatch');
   if(!types.includes(String(req.headers['content-type']||'')))throw new BadRequestException('Unsupported file format');
   const path=filePath(key);await mkdir(dirname(path),{recursive:true});let size=0;
   const limit=new Transform({transform(chunk,encoding,callback){size+=chunk.length;callback(size>500_000_000?new BadRequestException('File too large'):null,chunk)}});
   try{await pipeline(req,limit,createWriteStream(path,{flags:'wx'}));if(!size)throw new BadRequestException('Empty upload');return {key,size}}catch(error){await unlink(path).catch(()=>{});throw error}
 }
 @Get('content') async content(@Query('key') key:string,@Req() req:FileRequest,@Res() res:Response){const meta=await this.authorized(key,req.actor);const path=filePath(key);try{await stat(path)}catch{throw new BadRequestException('File missing')}res.type(meta.mimeType);res.setHeader('Content-Disposition','inline');res.sendFile(path)}
 @Get() async download(@Query('key') key:string,@Req() req:FileRequest){await this.authorized(key,req.actor);return {url:`${process.env.PUBLIC_API_URL||'http://localhost:4000/api/v1'}/files/content?key=${encodeURIComponent(key)}`,expiresIn:300}}
 private async authorized(key:string,actor:Actor){
   const material=await this.db.material.findFirst({where:{objectKey:key}});
   const submission=await this.db.assignmentSubmission.findFirst({where:{objectKey:key},include:{assignment:true}});
   const document=await this.db.document.findUnique({where:{objectKey:key},include:{employee:{include:{deployments:true}}}});
   const instruction=await this.db.assignment.findFirst({where:{instructionsObjectKey:key},include:{targets:true}});
   const evidence=await this.db.assessment.findFirst({where:{results:{path:['evidenceObjectKey'],equals:key}},include:{session:true}});
   if(!material&&!submission&&!document&&!instruction&&!evidence)throw new BadRequestException('File not found');
   assertOrganization(actor,material?.organizationId||submission?.assignment.organizationId||document?.employee.organizationId||instruction?.organizationId||evidence?.session.organizationId);
   const feature=material?'materials':submission||instruction?'assignments':document?document.kind==='CERTIFICATE'?'certificates':'documents':'checklists';
   if(actor.role!==Role.ADMIN){if(!featureRoles[feature]?.includes(actor.role))throw new BadRequestException('File unavailable');const override=await this.db.featurePermission.findUnique({where:{role_feature:{role:actor.role,feature}}});if(override&&!override.enabled)throw new BadRequestException('File unavailable')}
   if(material&&(!material.published&&!([Role.ADMIN,Role.ORG_ADMIN,Role.TRAINER] as Role[]).includes(actor.role)||actor.role===Role.EMPLOYEE&&!await this.db.enrollment.findUnique({where:{employeeId_moduleId:{employeeId:actor.employeeId||'',moduleId:material.moduleId}}})))throw new BadRequestException('File unavailable');
   if(submission&&actor.role===Role.EMPLOYEE&&submission.employeeId!==actor.employeeId)throw new BadRequestException('File unavailable');
   if(document&&actor.role===Role.EMPLOYEE&&document.employeeId!==actor.employeeId)throw new BadRequestException('File unavailable');
   if(document&&actor.role===Role.CLIENT&&(!document.clientVisible||!document.employee.deployments.some(d=>d.clientId===actor.clientId&&!d.endAt)))throw new BadRequestException('File unavailable');
   if(instruction&&actor.role===Role.EMPLOYEE){const enrolled=await this.db.enrollment.findUnique({where:{employeeId_moduleId:{employeeId:actor.employeeId||'',moduleId:instruction.moduleId}}});if(!instruction.publishedAt||!enrolled||instruction.targets.length&&!instruction.targets.some(t=>t.employeeId===actor.employeeId))throw new BadRequestException('File unavailable')}
   if(evidence&&actor.role===Role.TRAINER&&evidence.session.trainerId!==actor.id)throw new BadRequestException('File unavailable');
   return {mimeType:material?.mimeType||submission?.mimeType||document?.mimeType||'application/pdf'};
 }
}
