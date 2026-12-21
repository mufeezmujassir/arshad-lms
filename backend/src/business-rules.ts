export function deadlineFromJoiningDate(joiningDate:string,dayNumber:number){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)||dayNumber<1)throw new Error('Invalid deadline input');
  const date=new Date(`${joiningDate}T00:00:00.000Z`);
  if(Number.isNaN(date.getTime()))throw new Error('Invalid joining date');
  date.setUTCDate(date.getUTCDate()+dayNumber-1);
  return date;
}
// Training deadlines are dates. A requirement becomes overdue only on the next
// calendar day, using the organization's configured timezone.
export function trainingToday(now=new Date()){
  return new Intl.DateTimeFormat('en-CA',{timeZone:process.env.TRAINING_TIMEZONE||'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function isTrainingOverdue(dueAt:Date|null|undefined,now=new Date()){
  return !!dueAt&&dueAt.toISOString().slice(0,10)<trainingToday(now);
}
export function overdueCutoff(now=new Date()){
  return new Date(`${trainingToday(now)}T00:00:00.000Z`);
}
export function reconcileRegisters(participantIds:string[],attendanceIds:string[],trainingIds:string[],satisfactoryAssessmentIds:string[]){
  const issues:string[]=[];
  const attendance=new Set(attendanceIds),training=new Set(trainingIds),assessments=new Set(satisfactoryAssessmentIds);
  if(!participantIds.length)issues.push('No participants');
  for(const id of participantIds){
    if(!attendance.has(id))issues.push(`${id}: attendance missing`);
    if(!training.has(id))issues.push(`${id}: training completion missing`);
    if(!assessments.has(id))issues.push(`${id}: satisfactory assessment missing`);
  }
  return issues;
}
