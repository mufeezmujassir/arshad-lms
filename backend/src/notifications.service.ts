import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { overdueCutoff, trainingToday } from './business-rules';
import { trainingSettings } from './settings.controller';
@Injectable()
export class NotificationsService {
  constructor(private db:PrismaService){}
  @Interval(60 * 60 * 1000)
  async overdueTraining(){
    const settings=await trainingSettings(this.db);
    const overdue=await this.db.enrollment.findMany({where:{dueAt:{lt:overdueCutoff()},status:{not:'COMPLETED'}},include:{employee:{include:{users:true}}},take:500});
    const managers=await this.db.user.findMany({where:{role:{in:[Role.ORG_ADMIN,Role.HR,Role.TRAINER,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER]},active:true},select:{id:true,role:true,organizationId:true}});
    const day=trainingToday();
    for(const enrollment of overdue){
      const daysLate=Math.round((Date.parse(`${day}T00:00:00Z`)-Date.parse(`${enrollment.dueAt!.toISOString().slice(0,10)}T00:00:00Z`))/86400000);
      const level=daysLate>=settings.escalationLevel3Days?3:daysLate>=settings.escalationLevel2Days?2:1;
      const escalationRoles:Role[]=level===3?[Role.OPERATIONS_MANAGER,Role.ORG_ADMIN]:level===2?[Role.TRAINING_MANAGER,Role.ORG_ADMIN]:[Role.TRAINER,Role.HR,Role.ORG_ADMIN];
      const recipients=[...managers.filter(u=>u.organizationId===enrollment.employee.organizationId&&escalationRoles.includes(u.role)).map(u=>u.id),...enrollment.employee.users.filter(u=>u.active&&u.organizationId===enrollment.employee.organizationId).map(u=>u.id)];
      for(const userId of new Set(recipients)){
        const title=`Level ${level} overdue module ${enrollment.moduleId}: ${enrollment.employee.number}`;
        const exists=await this.db.notification.findFirst({where:{userId,title,createdAt:{gte:new Date(`${day}T00:00:00.000Z`)}}});
        if(!exists)await this.db.notification.create({data:{userId,title,body:`Mandatory training deadline was ${enrollment.dueAt?.toISOString().slice(0,10)}.`}});
      }
    }
  }
}
