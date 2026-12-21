import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { Actor, Roles } from './security';
class OrganizationDto { @IsString() @MinLength(2) name!:string; }
@Controller('organizations')
export class OrganizationsController {
 constructor(private db:PrismaService){}
 @Get() async list(@Req() req:{actor:Actor}){return this.db.organization.findMany({where:req.actor.role===Role.ADMIN?{}:{id:req.actor.organizationId||''},select:{id:true,name:true,active:true,_count:{select:{employees:true,users:true,clients:true}}},orderBy:{name:'asc'}})}
 @Roles(Role.ADMIN) @Post() async create(@Body() dto:OrganizationDto,@Req() req:{actor:Actor}){const org=await this.db.organization.create({data:{name:dto.name}});await this.db.auditLog.create({data:{actorId:req.actor.id,action:'ORGANIZATION_CREATE',entity:'Organization',entityId:org.id}});return org}
}
