// Shared tuning for Gobble Getaway: arena size, speeds and stage pacing.
export const VIEW = { width: 960, height: 540 };

export const TURKEY = {
  radius: 20,
  speed: 215,
  dashSpeed: 430,
  dashTime: 0.22,
  dashCooldown: 1.1,
  lives: 3,
  invulnerableTime: 1.4,
};

export const FARMER = {
  radius: 24,
  chaseSpeed: 168,
  searchSpeed: 118,
  sightRange: 330,
  catchRange: 34,
  loseSightTime: 1.0,
};

export const STAGES = [
  { name: 'Farmyard', cornNeeded: 5, farmerBonus: 0, knifeEvery: 2.6, heat: 0 },
  { name: 'Kitchen Door', cornNeeded: 7, farmerBonus: 26, knifeEvery: 2.0, heat: 1 },
];

export const PALETTE = {
  skyTop: '#ffd98a',
  skyBottom: '#f2a65a',
  ground: '#d98e4a',
  groundDark: '#b96f33',
  fence: '#7a4a21',
  hay: '#f4d35e',
  hayDark: '#d9a441',
  oven: '#4a4e69',
  ovenHot: '#e4572e',
  turkeyBody: '#8a5a2b',
  turkeyTail: '#c1443c',
  farmerHat: '#f2c14e',
  farmerCoat: '#31572c',
  ink: '#2b1608',
  cream: '#fff3d6',
};
