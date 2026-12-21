import { Body, Controller, Get, Post, Req, Res, UnauthorizedException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IsEmail, IsString, MinLength } from 'class-validator';
import * as argon2 from 'argon2';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from './prisma.service';
import { Public } from './security';
import { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { featureRoles } from './features';

class LoginDto { @IsEmail() email!: string; @IsString() password!: string; }
class ResetRequestDto { @IsEmail() email!: string; }
class ResetDto { @IsString() token!: string; @IsString() @MinLength(12) password!: string; }
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

@Controller('auth')
export class AuthController {
  constructor(private db: PrismaService, private jwt: JwtService) {}
  @Public() @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.db.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user?.active || !(await argon2.verify(user.passwordHash, dto.password))) throw new UnauthorizedException('Invalid credentials');
    const session = await this.db.authSession.create({ data: { userId: user.id, tokenHash: hash(randomBytes(32).toString('hex')), expiresAt: new Date(Date.now() + 7 * 86400_000) } });
    const token = await this.jwt.signAsync({ sub: user.id, sid: session.id }, { expiresIn: '7d' });
    res.cookie('access_token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 86400_000, path: '/' });
    await this.db.auditLog.create({ data: { actorId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id } });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
  @Post('logout') async logout(@Req() req: Request & { sessionId: string; actor: { id: string } }, @Res({ passthrough: true }) res: Response) {
    await this.db.authSession.update({ where: { id: req.sessionId }, data: { revokedAt: new Date() } });
    res.clearCookie('access_token', { path: '/' });
    await this.db.auditLog.create({ data: { actorId: req.actor.id, action: 'LOGOUT', entity: 'User', entityId: req.actor.id } });
    return { ok: true };
  }
  @Get('me') async me(@Req() req: Request & { actor: { id: string } }) {
    const user=await this.db.user.findUnique({ where: { id: req.actor.id }, select: { id: true, name: true, email: true, role: true, employeeId: true, clientId: true, organizationId:true,organization:{select:{name:true}} } });
    if(!user)return null;
    const overrides=await this.db.featurePermission.findMany({where:{role:user.role}});
    const permissions=Object.entries(featureRoles).filter(([feature,roles])=>roles.includes(user.role)&&!overrides.some(o=>o.feature===feature&&!o.enabled)).map(([feature])=>feature);
    return {...user,permissions};
  }
  @Public() @Post('forgot-password') async forgot(@Body() dto: ResetRequestDto) {
    const user = await this.db.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (user?.active) {
      const token = randomBytes(32).toString('hex');
      await this.db.passwordReset.create({ data: { userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + 30 * 60_000) } });
      if(process.env.SMTP_HOST&&process.env.SMTP_FROM){
        const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_PORT==='465',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined});
        const link=`${process.env.FRONTEND_URL||'http://localhost:3000'}/reset-password?token=${encodeURIComponent(token)}`;
        await transport.sendMail({from:process.env.SMTP_FROM,to:user.email,subject:'Reset your training portal password',text:`Use this link within 30 minutes to reset your password: ${link}`});
      }else if(process.env.NODE_ENV!=='production') console.info(`Password reset for ${user.email}: ${token}`);
      else throw new ServiceUnavailableException('Password reset email is not configured');
    }
    return { message: 'If an account exists, reset instructions have been issued.' };
  }
  @Public() @Post('reset-password') async reset(@Body() dto: ResetDto) {
    const record = await this.db.passwordReset.findUnique({ where: { tokenHash: hash(dto.token) } });
    if (!record || record.usedAt || record.expiresAt < new Date()) throw new BadRequestException('Invalid or expired reset token');
    await this.db.$transaction([this.db.user.update({ where: { id: record.userId }, data: { passwordHash: await argon2.hash(dto.password, { type: argon2.argon2id }) } }), this.db.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } }), this.db.authSession.updateMany({ where: { userId: record.userId }, data: { revokedAt: new Date() } })]);
    return { ok: true };
  }
}
