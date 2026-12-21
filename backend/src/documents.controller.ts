import { BadRequestException, Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { IsBoolean, IsInt, IsString, Max, Min } from 'class-validator';
import { PrismaService } from './prisma.service';
import { Actor, Roles, assertUploadedKey, assertOrganization, organizationScope } from './security';
class DocumentDto{ @IsString() employeeId!:string;@IsString() title!:string;@IsString() objectKey!:string;@IsString() mimeType!:string;@IsInt() @Min(1) @Max(20_000_000) size!:number;@IsBoolean() clientVisible!:boolean; }
const types=['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png'];
@Controller('documents')
export class DocumentsController {
 constructor(private db:PrismaService){}
 @Get() list(@Req() req:{actor:Actor}){const a=req.actor;return this.db.document.findMany({where:{AND:[{employee:organizationScope(a)},a.role===Role.EMPLOYEE?{employeeId:a.employeeId||''}:a.role===Role.CLIENT?{clientVisible:true,employee:{deployments:{some:{clientId:a.clientId||'',endAt:null}}}}:{}]},select:{id:true,employeeId:true,kind:true,title:true,objectKey:true,mimeType:true,size:true,clientVisible:true,createdAt:true},orderBy:{createdAt:'desc'}})}
 @Roles(Role.ADMIN,Role.HR,Role.TRAINER) @Post() async create(@Body() dto:DocumentDto,@Req() req:{actor:Actor}){return this.save('DOCUMENT',dto,req.actor)}
 protected async save(kind:string,dto:DocumentDto,actor:Actor){assertUploadedKey(actor,dto.objectKey);const employee=await this.db.employee.findUnique({where:{id:dto.employeeId}});assertOrganization(actor,employee?.organizationId);if(!types.includes(dto.mimeType))throw new BadRequestException('Unsupported file type');const doc=await this.db.document.create({data:{...dto,kind,uploadedById:actor.id}});await this.db.auditLog.create({data:{actorId:actor.id,action:'DOCUMENT_UPLOAD',entity:'Document',entityId:doc.id}});return doc}
}
@Controller('certificates')
export class CertificatesController {
 constructor(private db:PrismaService){}
 @Get() list(@Req() req:{actor:Actor}){const a=req.actor;return this.db.document.findMany({where:{kind:'CERTIFICATE',AND:[{employee:organizationScope(a)},a.role===Role.EMPLOYEE?{employeeId:a.employeeId||''}:a.role===Role.CLIENT?{clientVisible:true,employee:{deployments:{some:{clientId:a.clientId||'',endAt:null}}}}:{}]},orderBy:{createdAt:'desc'}})}
 @Roles(Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER) @Post() async create(@Body() dto:DocumentDto,@Req() req:{actor:Actor}){assertUploadedKey(req.actor,dto.objectKey);const employee=await this.db.employee.findUnique({where:{id:dto.employeeId}});assertOrganization(req.actor,employee?.organizationId);if(!types.includes(dto.mimeType))throw new BadRequestException('Unsupported file type');const doc=await this.db.document.create({data:{...dto,kind:'CERTIFICATE',uploadedById:req.actor.id}});await this.db.auditLog.create({data:{actorId:req.actor.id,action:'CERTIFICATE_UPLOAD',entity:'Document',entityId:doc.id}});return doc}
}
