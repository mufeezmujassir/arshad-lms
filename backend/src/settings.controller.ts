import { BadRequestException, Body, Controller, Get, Patch, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsString, Max, Min } from 'class-validator';
import { PrismaService } from './prisma.service';
import { featureRoles } from './features';
import { Roles } from './security';

class PermissionDto { @IsEnum(Role) role!:Role; @IsString() feature!:string; @IsBoolean() enabled!:boolean; }
class SettingsDto { @IsInt() @Min(1) @Max(3) day3!:number; @IsInt() @Min(1) @Max(7) day7!:number; @IsInt() @Min(0) @Max(30) escalationLevel2Days!:number; @IsInt() @Min(0) @Max(30) escalationLevel3Days!:number; }
export const defaultSettings={day3:3,day7:7,escalationLevel2Days:1,escalationLevel3Days:3};
export async function trainingSettings(db:PrismaService){const row=await db.systemSetting.findUnique({where:{key:'training'}});return {...defaultSettings,...(row?.value as object||{})} as typeof defaultSettings;}

@Controller('permissions') @Roles(Role.ADMIN)
export class PermissionsController {
  constructor(private db:PrismaService){}
  @Get() async list(){const overrides=await this.db.featurePermission.findMany();return {matrix:featureRoles,overrides};}
  @Patch() async update(@Body() dto:PermissionDto,@Req() req:{actor:{id:string}}){
    if(dto.role===Role.ADMIN)throw new BadRequestException('Administrator permissions are protected');
    if(!featureRoles[dto.feature]?.includes(dto.role))throw new BadRequestException('Role cannot access this feature');
    const value=await this.db.featurePermission.upsert({where:{role_feature:{role:dto.role,feature:dto.feature}},create:dto,update:{enabled:dto.enabled}});
    await this.db.auditLog.create({data:{actorId:req.actor.id,action:'PERMISSION_UPDATE',entity:'FeaturePermission',entityId:`${dto.role}:${dto.feature}`,details:{enabled:dto.enabled}}});return value;
  }
}
@Controller('settings') @Roles(Role.ADMIN)
export class SettingsController {
  constructor(private db:PrismaService){}
  @Get() get(){return trainingSettings(this.db)}
  @Patch() async update(@Body() dto:SettingsDto,@Req() req:{actor:{id:string}}){
    if(dto.escalationLevel3Days<dto.escalationLevel2Days)throw new BadRequestException('Level 3 escalation must follow Level 2');
    const value={day3:dto.day3,day7:dto.day7,escalationLevel2Days:dto.escalationLevel2Days,escalationLevel3Days:dto.escalationLevel3Days};
    await this.db.$transaction([
      this.db.systemSetting.upsert({where:{key:'training'},create:{key:'training',value},update:{value}}),
      this.db.trainingModule.updateMany({where:{id:{in:[1,2]}},data:{deadlineDays:dto.day3}}),
      this.db.trainingModule.updateMany({where:{id:{in:[3,4]}},data:{deadlineDays:dto.day7}}),
    ]);
    await this.db.auditLog.create({data:{actorId:req.actor.id,action:'TRAINING_SETTINGS_UPDATE',entity:'SystemSetting',entityId:'training',details:value}});return value;
  }
}
