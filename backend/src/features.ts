import { Role } from '@prisma/client';

export const featureRoles: Record<string, Role[]> = {
  dashboard: Object.values(Role),
  organizations: [Role.ADMIN,Role.ORG_ADMIN],
  employees: [Role.ADMIN,Role.ORG_ADMIN,Role.HR,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER,Role.TRAINER,Role.EMPLOYEE,Role.CLIENT],
  modules: [Role.ADMIN,Role.ORG_ADMIN,Role.HR,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER,Role.TRAINER,Role.EMPLOYEE],
  sessions: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER,Role.EMPLOYEE,Role.CLIENT],
  checklists: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER],
  quizzes: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER,Role.EMPLOYEE],
  assignments: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER,Role.EMPLOYEE],
  materials: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINER,Role.EMPLOYEE],
  // Client/customer management is retained in the data model for future deployment
  // workflows, but it is intentionally not exposed in the current organization-first UI.
  clients: [],
  locations: [Role.ADMIN,Role.ORG_ADMIN,Role.OPERATIONS_MANAGER,Role.TRAINING_MANAGER,Role.CLIENT],
  deployments: [Role.ADMIN,Role.ORG_ADMIN,Role.OPERATIONS_MANAGER,Role.CLIENT],
  'training-plans': [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.EMPLOYEE,Role.CLIENT],
  compliance: [Role.ADMIN,Role.ORG_ADMIN,Role.HR,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER,Role.EMPLOYEE,Role.CLIENT],
  calendars: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER,Role.EMPLOYEE,Role.CLIENT],
  notifications: Object.values(Role),
  users: [Role.ADMIN,Role.ORG_ADMIN],
  'audit-logs': [Role.ADMIN,Role.ORG_ADMIN],
  reports: [Role.ADMIN,Role.ORG_ADMIN,Role.HR,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER,Role.TRAINER,Role.CLIENT],
  'client-training-requests': [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.CLIENT],
  documents: [Role.ADMIN,Role.ORG_ADMIN,Role.HR,Role.TRAINING_MANAGER,Role.OPERATIONS_MANAGER,Role.TRAINER,Role.EMPLOYEE,Role.CLIENT],
  certificates: [Role.ADMIN,Role.ORG_ADMIN,Role.TRAINING_MANAGER,Role.TRAINER,Role.EMPLOYEE,Role.CLIENT],
  'my-quiz-results': [Role.EMPLOYEE],
  permissions: [Role.ADMIN],
  settings: [Role.ADMIN],
};
export const routeFeature: Record<string,string> = {
  'training-modules':'modules', 'audit-logs':'audit-logs',
};
export function featureForPath(path:string){
  const segment=path.replace(/^\/api\/v1\//,'').split(/[/?]/)[0];
  if(segment==='auth'||segment==='files')return null;
  return routeFeature[segment]||segment;
}
