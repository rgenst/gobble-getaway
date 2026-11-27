// Canvas drawing: autumn farmyard, turkey, farmer, hazards and screens.
import { VIEW, STAGES, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, stageIndex) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, stageIndex ? '#f6b17a' : PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyBottom);
  sky.addColorStop(0.46, PALETTE.ground);
  sky.addColorStop(1, PALETTE.groundDark);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff0b3';
  ctx.beginPath(); ctx.arc(850, 62, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.fence;
  for (let x = 8; x < VIEW.width; x += 46) ctx.fillRect(x, 226, 8, 44);
  ctx.fillRect(0, 238, VIEW.width, 7);
  ctx.fillRect(0, 256, VIEW.width, 7);
  ctx.fillStyle = 'rgba(255,243,214,0.55)';
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 137) % VIEW.width;
    const y = 300 + ((i * 89) % 210);
    ctx.fillRect(x, y, 18, 3);
  }
}

function drawHay(ctx, hay) {
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath(); ctx.ellipse(hay.x, hay.y, hay.r, hay.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.hayDark;
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hay.x - hay.r * 0.7, hay.y + i * 9);
    ctx.lineTo(hay.x + hay.r * 0.7, hay.y + i * 7);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE', hay.x, hay.y + 4);
}

function drawOven(ctx, oven, time) {
  ctx.fillStyle = PALETTE.oven;
  roundRect(ctx, oven.x, oven.y, oven.w, oven.h, 10); ctx.fill();
  ctx.fillStyle = '#22223b';
  roundRect(ctx, oven.x + 14, oven.y + 16, oven.w - 28, oven.h - 28, 8); ctx.fill();
  ctx.fillStyle = PALETTE.ovenHot;
  const flicker = 0.75 + Math.sin(time * 9 + oven.x) * 0.2;
  ctx.globalAlpha = flicker;
  ctx.beginPath(); ctx.ellipse(oven.x + oven.w / 2, oven.y + oven.h / 2 + 6, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', oven.x + oven.w / 2, oven.y - 6);
}

function drawGate(ctx, gate, open) {
  ctx.fillStyle = open ? '#7fb069' : '#8d6e63';
  roundRect(ctx, gate.x, gate.y - gate.h / 2, gate.w, gate.h, 8); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'EXIT' : 'LOCKED', gate.x + gate.w / 2, gate.y - gate.h / 2 - 10);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(gate.x + 8, gate.y - 4, 18, 8);
}

function drawCorn(ctx, corn, time) {
  const y = corn.y + Math.sin(time * 3 + corn.bob) * 3;
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.ellipse(corn.x, y, 9, 15, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e0a100';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(corn.x - 6, y - 8); ctx.lineTo(corn.x + 6, y + 8); ctx.stroke();
  ctx.fillStyle = '#5a9367';
  ctx.beginPath(); ctx.ellipse(corn.x - 8, y + 10, 8, 4, -0.6, 0, Math.PI * 2); ctx.fill();
}

function drawTurkey(ctx, turkey, time) {
  const blink = turkey.hurtWait > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  ctx.scale(turkey.facing, 1);
  ctx.globalAlpha = blink ? 0.45 : 1;
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath(); ctx.ellipse(-22, -8, 10, 24, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a47148';
  ctx.beginPath(); ctx.ellipse(4, 6, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e07a3f';
  ctx.lineWidth = 3;
  const step = Math.sin(time * 14) * 5;
  ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(-8, 27 + step); ctx.moveTo(8, 18); ctx.lineTo(10, 27 - step); ctx.stroke();
  ctx.fillStyle = '#d9c7a7';
  ctx.beginPath(); ctx.arc(20, -13, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.moveTo(29, -13); ctx.lineTo(40, -9); ctx.lineTo(29, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(25, -3, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(23, -16, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (turkey.hidden) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('hidden', turkey.x, turkey.y - 34);
  }
}

function drawFarmer(ctx, farmer) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.fillStyle = PALETTE.farmerCoat;
  roundRect(ctx, -17, -8, 34, 38, 9); ctx.fill();
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath(); ctx.arc(0, -20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath(); ctx.ellipse(0, -30, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-12, -42, 24, 13);
  ctx.strokeStyle = '#6d4c2f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(16, 4); ctx.lineTo(34, -16); ctx.stroke();
  ctx.strokeStyle = '#c0c6ce';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(34, -16); ctx.lineTo(42, -24); ctx.moveTo(34, -16); ctx.lineTo(44, -14); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = farmer.state === 'chase' ? '#c1121f' : PALETTE.ink;
  ctx.font = 'bold 15px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(farmer.state === 'chase' ? 'SPOTTED!' : '?', farmer.x, farmer.y - 52);
}

function drawKnife(ctx, knife) {
  if (knife.phase === 'warn') {
    ctx.strokeStyle = '#c1121f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(knife.x, knife.y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(193,18,31,0.25)';
    ctx.beginPath(); ctx.arc(knife.x, knife.y, 26, 0, Math.PI * 2); ctx.fill();
    return;
  }
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(0.8);
  ctx.fillStyle = '#d7dde8';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(10, 8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-4, 8, 8, 16);
  ctx.restore();
}

function drawHud(ctx, world) {
  const stage = STAGES[world.stageIndex];
  ctx.fillStyle = 'rgba(43,22,8,0.82)';
  roundRect(ctx, 14, 12, 430, 54, 12); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 19px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 28, 36);
  ctx.font = 'bold 16px Georgia';
  ctx.fillText(`Corn ${world.corn}/${stage.cornNeeded}   Lives ${'♥'.repeat(Math.max(0, world.turkey.lives))}`, 28, 58);
  ctx.fillStyle = 'rgba(43,22,8,0.82)';
  roundRect(ctx, VIEW.width - 330, 12, 316, 54, 12); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'right';
  ctx.font = 'bold 19px Georgia';
  ctx.fillText(stage.name, VIEW.width - 28, 36);
  ctx.font = '14px Georgia';
  ctx.fillText(world.corn >= stage.cornNeeded ? 'Gate open — run right!' : 'Collect corn to open the gate', VIEW.width - 24, 58);
  if (world.messageTime > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px Georgia';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(world.message, VIEW.width / 2 + 2, 96);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(world.message, VIEW.width / 2, 94);
  }
}

function drawTitle(ctx, world) {
  drawBackdrop(ctx, 0);
  drawTurkey(ctx, { ...world.turkey, x: 330, y: 330, facing: 1, hurtWait: 0, hidden: false }, 1);
  drawFarmer(ctx, { x: 650, y: 300, state: 'chase' });
  ctx.fillStyle = 'rgba(43,22,8,0.78)';
  roundRect(ctx, 190, 70, 580, 210, 22); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 58px Georgia';
  ctx.fillText('GOBBLE GETAWAY', VIEW.width / 2, 150);
  ctx.font = '21px Georgia';
  ctx.fillText('Outrun the farmer. Dodge the oven and knives.', VIEW.width / 2, 190);
  ctx.fillText('Collect corn, hide in hay, reach the gate.', VIEW.width / 2, 220);
  ctx.font = 'bold 24px Georgia';
  ctx.fillText('Click or press Enter to run', VIEW.width / 2, 262);
  ctx.font = '16px Georgia';
  ctx.fillText('WASD / arrows move · Space or mouse dash · R restart', VIEW.width / 2, 486);
}

function drawEnd(ctx, world) {
  drawBackdrop(ctx, world.stageIndex);
  drawTurkey(ctx, world.turkey, world.time);
  drawFarmer(ctx, world.farmer);
  ctx.fillStyle = 'rgba(43,22,8,0.82)';
  roundRect(ctx, 230, 120, 500, 240, 22); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Georgia';
  ctx.fillText(world.mode === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 205);
  ctx.font = '23px Georgia';
  ctx.fillText(world.mode === 'escaped' ? 'No Thanksgiving dinner tonight.' : 'The farmer wins this round.', VIEW.width / 2, 248);
  ctx.font = 'bold 26px Georgia';
  ctx.fillText(`Final score ${Math.floor(world.score)}`, VIEW.width / 2, 292);
  ctx.font = 'bold 22px Georgia';
  ctx.fillText('Click or press R to run again', VIEW.width / 2, 336);
}

export function render(ctx, world) {
  if (world.mode === 'title') { drawTitle(ctx, world); return; }
  if (world.mode === 'caught' || world.mode === 'escaped') { drawEnd(ctx, world); return; }
  drawBackdrop(ctx, world.stageIndex);
  for (const oven of world.ovens) drawOven(ctx, oven, world.time);
  drawGate(ctx, world.gate, world.corn >= STAGES[world.stageIndex].cornNeeded);
  for (const corn of world.corns) if (!corn.taken) drawCorn(ctx, corn, world.time);
  for (const knife of world.knives) drawKnife(ctx, knife);
  drawFarmer(ctx, world.farmer);
  drawTurkey(ctx, world.turkey, world.time);
  for (const hay of world.hayBales) drawHay(ctx, hay);
  drawHud(ctx, world);
}
