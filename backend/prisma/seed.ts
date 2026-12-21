import { PrismaClient,Role } from '@prisma/client';
import * as argon2 from 'argon2';
const db=new PrismaClient();
async function main(){
  const modules=[
    {id:1,name:'Induction & Orientation',description:'Company policies, procedures, responsibilities and discipline',deadlineDays:3},
    {id:2,name:'Role-Specific Skills and OJT',description:'Operational duties and practical on-the-job training',deadlineDays:3},
    {id:3,name:'Fire Training',description:'Fire safety, prevention and firefighting procedures',deadlineDays:7},
    {id:4,name:'First Aid Training',description:'Emergency medical response and first aid procedures',deadlineDays:7},
    {id:5,name:'Motivation and Annual Training Plans',description:'Customized training, refresher programmes and motivation',deadlineDays:null}
  ];
  for(const module of modules)await db.trainingModule.upsert({where:{id:module.id},create:module,update:{name:module.name,description:module.description}});
  for(let id=1;id<=10;id++)await db.checklist.upsert({where:{id},create:{id},update:{}});
  const email=process.env.SEED_ADMIN_EMAIL,password=process.env.SEED_ADMIN_PASSWORD;
  if(email&&password){if(password.length<12)throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters');await db.user.upsert({where:{email:email.toLowerCase()},create:{email:email.toLowerCase(),name:'Administrator',role:Role.ADMIN,passwordHash:await argon2.hash(password,{type:argon2.argon2id})},update:{}});}
  console.log('Seeded five modules and ten unconfigured checklist identities');
}
main().finally(()=>db.$disconnect());
