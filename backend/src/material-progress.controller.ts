import { Controller, Get, NotFoundException, Param, Post, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { Actor, Roles } from './security';
@Controller('materials')
export class MaterialProgressController {
 constructor(private db:PrismaService){}
 @Roles(Role.EMPLOYEE) @Get('my-progress') myProgress(@Req() req:{actor:Actor}){return this.db.materialProgress.findMany({where:{employeeId:req.actor.employeeId||''},include:{material:{select:{id:true,title:true,moduleId:true}}}})}
 @Roles(Role.EMPLOYEE) @Post(':id/complete') async complete(@Param('id') id:string,@Req() req:{actor:Actor}){const progress=await this.db.materialProgress.findUnique({where:{materialId_employeeId:{materialId:id,employeeId:req.actor.employeeId||''}}});if(!progress)throw new NotFoundException('Open the material first');return this.db.materialProgress.update({where:{id:progress.id},data:{completedAt:new Date()}})}
}
