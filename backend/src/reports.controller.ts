import { BadRequestException, Controller, ForbiddenException, Get, Param, Query, Req, Res } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { isTrainingOverdue } from './business-rules';
import { Actor } from './security';
import { Response } from 'express';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

type Row=Record<string,string|number>;
const names=['employees','attendance','quizzes','assignments','assessments','verification','module5','compliance'];
@Controller('reports')
export class ReportsController {
  constructor(private db:PrismaService){}
  @Get(':type') async export(@Param('type') type:string,@Query('format') format:string,@Req() req:{actor:Actor},@Res() res:Response){
    if(!names.includes(type))throw new BadRequestException('Unknown report');
    if(!['pdf','xlsx'].includes(format))throw new BadRequestException('Choose pdf or xlsx');
    if(req.actor.role===Role.CLIENT&&['quizzes','assignments'].includes(type))throw new ForbiddenException();
    const rows=await this.rows(type,req.actor);
    await this.db.auditLog.create({data:{actorId:req.actor.id,action:'REPORT_EXPORT',entity:type,details:{format,rowCount:rows.length}}});
    if(format==='xlsx'){
      const workbook=new ExcelJS.Workbook(),sheet=workbook.addWorksheet(type);
      const headers=rows.length?Object.keys(rows[0]):['No records'];
      sheet.columns=headers.map(key=>({header:key,key,width:Math.max(18,Math.min(36,key.length+10))}));
      sheet.addRows(rows);sheet.getRow(1).font={bold:true};
      res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');res.setHeader('Content-Disposition',`attachment; filename="${type}.xlsx"`);
      await workbook.xlsx.write(res);res.end();return;
    }
    const doc=new PDFDocument({margin:45});res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition',`attachment; filename="${type}.pdf"`);doc.pipe(res);
    doc.fontSize(18).text(`${type[0].toUpperCase()+type.slice(1)} report`);doc.moveDown();doc.fontSize(9).text(`Generated ${new Date().toISOString()}`);doc.moveDown();
    for(const row of rows){doc.fontSize(9).text(Object.entries(row).map(([key,value])=>`${key}: ${value}`).join('  |  '));doc.moveDown(.5)}
    if(!rows.length)doc.fontSize(10).text('No records.');doc.end();
  }
  private async rows(type:string,actor:Actor):Promise<Row[]>{
    const scoped=actor.role===Role.ADMIN?null:actor.role===Role.EMPLOYEE?[actor.employeeId||'']:actor.role===Role.CLIENT?(await this.db.deployment.findMany({where:{clientId:actor.clientId||'',endAt:null,employee:{organizationId:actor.organizationId||''}},select:{employeeId:true}})).map(x=>x.employeeId):(await this.db.employee.findMany({where:{organizationId:actor.organizationId||''},select:{id:true}})).map(x=>x.id);
    const employeeFilter=scoped?{employeeId:{in:scoped}}:{};
    if(type==='employees'){const data=await this.db.employee.findMany({where:scoped?{id:{in:scoped}}:{},select:{number:true,fullName:true,designation:true,joiningDate:true,status:true}});return data.map(x=>({Number:x.number,Employee:x.fullName,Designation:x.designation||'',Joined:x.joiningDate.toISOString().slice(0,10),Status:x.status}))}
    if(type==='attendance'){const data=await this.db.attendance.findMany({where:{...employeeFilter,...(actor.role===Role.CLIENT?{session:{location:{clientId:actor.clientId||''}}}:{})},include:{employee:true,session:true}});return data.map(x=>({Employee:x.employee.number,Session:x.session.title,Present:x.present?'Yes':'No',Recorded:x.recordedAt.toISOString()}))}
    if(type==='quizzes'){const data=await this.db.quizAttempt.findMany({where:{...employeeFilter,...(actor.role===Role.EMPLOYEE?{releasedAt:{not:null}}:{})},include:{employee:true,quiz:true}});return data.map(x=>({Employee:x.employee.number,Quiz:x.quiz.title,Attempt:x.attemptNumber,Score:x.score??0,Released:x.releasedAt?.toISOString()||''}))}
    if(type==='assignments'){const data=await this.db.assignmentSubmission.findMany({where:employeeFilter,include:{employee:true,assignment:true}});return data.map(x=>({Employee:x.employee.number,Assignment:x.assignment.title,Version:x.version,Status:x.status,Marks:x.marks??0}))}
    if(type==='assessments'){const data=await this.db.assessment.findMany({where:{...employeeFilter,...(actor.role===Role.CLIENT?{session:{location:{clientId:actor.clientId||''}}}:{})},include:{employee:true,session:true}});return data.map(x=>({Employee:x.employee.number,Session:x.session.title,Checklist:x.checklistId,Attempt:x.attemptNumber,Outcome:x.outcome}))}
    if(type==='verification'){const data=await this.db.verification.findMany({where:{AND:[{session:{organizationId:actor.role===Role.ADMIN?undefined:actor.organizationId||''}},actor.role===Role.CLIENT?{session:{location:{clientId:actor.clientId||''}}}:actor.role===Role.EMPLOYEE?{session:{participants:{some:{employeeId:actor.employeeId||''}}}}:{}]},include:{session:true}});return data.map(x=>({Session:x.session.title,Module:x.session.moduleId,Status:x.status,Approved:x.approvedAt?.toISOString()||''}))}
    if(type==='module5'){const data=await this.db.trainingPlan.findMany({where:{AND:[{location:{client:{organizationId:actor.role===Role.ADMIN?undefined:actor.organizationId||''}}},actor.role===Role.CLIENT?{location:{clientId:actor.clientId||''}}:actor.role===Role.EMPLOYEE?{employeeId:actor.employeeId||''}:{}]},include:{location:{include:{client:true}}}});return data.map(x=>({Employee:x.employeeId,Client:x.location.client.name,Location:x.location.name,Plan:x.title,Due:x.dueAt.toISOString().slice(0,10),Status:x.status}))}
    const deployments=await this.db.deployment.findMany({where:{endAt:null,employee:{organizationId:actor.role===Role.ADMIN?undefined:actor.organizationId||''},...(actor.role===Role.CLIENT?{clientId:actor.clientId||''}:actor.role===Role.EMPLOYEE?{employeeId:actor.employeeId||''}:{})},include:{employee:{include:{enrollments:true}},client:true,location:true}});
    const plans=await this.db.trainingPlan.findMany({where:{locationId:{in:deployments.map(d=>d.locationId)}}});
    return deployments.map(d=>{const mandatory=d.employee.enrollments.filter(e=>e.moduleId<=4);const overdue=mandatory.some(e=>e.status!=='COMPLETED'&&isTrainingOverdue(e.dueAt));const locationPlans=plans.filter(p=>p.locationId===d.locationId&&p.employeeId===d.employeeId);const complete=mandatory.length===4&&mandatory.every(e=>e.status==='COMPLETED')&&locationPlans.length>0&&locationPlans.every(p=>p.status==='COMPLETED');return {Employee:d.employee.number,Client:d.client.name,Location:d.location.name,Status:overdue||locationPlans.some(p=>p.status!=='COMPLETED'&&isTrainingOverdue(p.dueAt))?'NON_COMPLIANT':!locationPlans.length?'PENDING_PLAN':complete?'COMPLIANT':'IN_PROGRESS'}});
  }
}
