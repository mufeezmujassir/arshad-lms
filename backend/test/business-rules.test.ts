import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {deadlineFromJoiningDate,isTrainingOverdue,reconcileRegisters} from '../src/business-rules';
test('Day 3 and Day 7 use inclusive calendar days across month boundaries',()=>{
  assert.equal(deadlineFromJoiningDate('2026-12-30',3).toISOString().slice(0,10),'2027-01-01');
  assert.equal(deadlineFromJoiningDate('2026-12-30',7).toISOString().slice(0,10),'2027-01-05');
  assert.equal(isTrainingOverdue(deadlineFromJoiningDate('2026-12-06',3),new Date('2026-12-08T12:00:00Z')),false);
  assert.equal(isTrainingOverdue(deadlineFromJoiningDate('2026-12-06',3),new Date('2026-12-08T18:30:00Z')),true);
});
test('every participant needs all three official registers',()=>{
  assert.deepEqual(reconcileRegisters(['A','B'],['A','B'],['A','B'],['A']),['B: satisfactory assessment missing']);
  assert.deepEqual(reconcileRegisters(['A'],['A'],['A'],['A']),[]);
  assert.deepEqual(reconcileRegisters([],[],[],[]),['No participants']);
});
