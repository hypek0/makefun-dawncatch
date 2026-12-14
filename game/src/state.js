// The day itself: clock, money, catch log, bait stock and gear levels.
import { BAITS, DAY, GEAR, SPOTS, clockText } from './config.js';

export function newDay() {
  return {
    minute: DAY.startMinute, money: 60000, earned: 0,
    spotIndex: 0, baitIndex: 0,
    baitStock: { cacing: 99, udang: 2, cumi: 2 },
    gear: { line: 0, reel: 0, rod: 0 },
    log: [], casts: 0, snapped: 0, escaped: 0,
    phase: 'choose', message: 'Pick a spot, then cast into the dawn.',
  };
}

export function spotOf(day) { return SPOTS[day.spotIndex]; }
export function baitOf(day) { return BAITS[day.baitIndex]; }
export function dayOver(day) { return day.minute >= DAY.endMinute; }
export function quotaMet(day) { return day.earned >= DAY.quotaRupiah; }

export function spendCast(day) {
  day.casts += 1;
  day.minute += DAY.castMinutes;
  const bait = baitOf(day);
  if (day.baitStock[bait.id] > 0 && bait.id !== 'cacing') day.baitStock[bait.id] -= 1;
  if (day.baitStock[bait.id] <= 0) day.baitIndex = 0; // fall back to worms
}

export function recordCatch(day, entry) {
  day.log.push(entry);
  day.money += entry.value;
  day.earned += entry.value;
}

export function buyBait(day, bait) {
  if (day.money < bait.cost || bait.cost === 0) return false;
  day.money -= bait.cost;
  day.baitStock[bait.id] += 3;
  return true;
}

export function buyGear(day, gearId) {
  const gear = GEAR.find((g) => g.id === gearId);
  const level = day.gear[gearId];
  if (!gear || level >= 2) return false;
  const price = gear.prices[level + 1];
  if (day.money < price) return false;
  day.money -= price;
  day.gear[gearId] = level + 1;
  return true;
}

export function daySummary(day) {
  const best = day.log.reduce((a, c) => (c.value > (a ? a.value : -1) ? c : a), null);
  return {
    caught: day.log.length, earned: day.earned, casts: day.casts,
    snapped: day.snapped, escaped: day.escaped, best,
    clock: clockText(day.minute), quotaMet: quotaMet(day),
  };
}
