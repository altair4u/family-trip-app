import test from 'node:test';
import assert from 'node:assert/strict';
import * as ui from '../app.js';

test('time slots classify source clock times and ranges without assigning new times', () => {
  assert.equal(typeof ui.itineraryTimeSlot, 'function');
  for (const [value, expected] of [
    ['05:59','새벽'], ['06:00','오전'], ['11:59','오전'],
    ['12:00','점심'], ['13:59','점심'], ['14:00','오후'],
    ['17:59','오후'], ['18:00','저녁'], ['21:59','저녁'],
    ['22:00','야간'], ['23:59','야간'], ['09:00–11:00','오전'],
    ['11:00–14:00','오전–오후'], ['23:00–01:00','야간–새벽'],
    ['야간','야간'], ['일몰 무렵','일몰 무렵'],
    [undefined,'시간 미정'], [null,'시간 미정'], ['미정','시간 미정'],
    ['24:00','시간 미정'], ['09:60','시간 미정'],
    ['09:00garbage','시간 미정'], ['<img>','시간 미정'],
  ]) assert.equal(ui.itineraryTimeSlot(value), expected, String(value));
});