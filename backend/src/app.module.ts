import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaService } from './prisma.service';
import { AuthGuard, RolesGuard } from './security';
import { AuthController } from './auth.controller';
import { UsersController,EmployeesController,ModulesController,ChecklistsController,SessionsController } from './core.controller';
import { MaterialsController,QuizzesController,AssignmentsController } from './learning.controller';
import { ClientsController,LocationsController,DeploymentsController,PlansController,RequestsController,ComplianceController,CalendarsController,NotificationsController,AuditController,DashboardController } from './operations.controller';
import { FilesController } from './files.controller';
import { ReportsController } from './reports.controller';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsService } from './notifications.service';
import { DocumentsController, CertificatesController } from './documents.controller';
import { MaterialProgressController } from './material-progress.controller';
import { OrganizationsController } from './organizations.controller';
import { PermissionsController, SettingsController } from './settings.controller';
@Module({imports:[ConfigModule.forRoot({isGlobal:true}),JwtModule.registerAsync({global:true,inject:[ConfigService],useFactory:(config:ConfigService)=>({secret:config.get<string>('JWT_SECRET')||'development-only-change-me'})}),ThrottlerModule.forRoot([{ttl:60000,limit:60}]),ScheduleModule.forRoot()],controllers:[AuthController,UsersController,EmployeesController,ModulesController,ChecklistsController,SessionsController,MaterialsController,MaterialProgressController,QuizzesController,AssignmentsController,ClientsController,LocationsController,DeploymentsController,PlansController,RequestsController,ComplianceController,CalendarsController,NotificationsController,AuditController,DashboardController,FilesController,ReportsController,DocumentsController,CertificatesController,PermissionsController,SettingsController,OrganizationsController],providers:[PrismaService,NotificationsService,{provide:APP_GUARD,useClass:ThrottlerGuard},{provide:APP_GUARD,useClass:AuthGuard},{provide:APP_GUARD,useClass:RolesGuard}]})
export class AppModule {}
