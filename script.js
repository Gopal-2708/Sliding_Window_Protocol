/* ===================================================
   Virtual Labs – Computer Networks Lab
   Go-Back-N ARQ Experiment
   script.js
=================================================== */

'use strict';

/* ===================================================
   1. NAVIGATION
=================================================== */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const target = item.dataset.section;
    // Toggle sidebar active
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    // Toggle section
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.getElementById(target).classList.add('active');
    // On mobile scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Draw theory diagram if navigating to theory
    if (target === 'theory') setTimeout(drawTheoryDiagram, 100);
  });
});

/* ===================================================
   2. THEORY DIAGRAM
=================================================== */
function drawTheoryDiagram() {
  const canvas = document.getElementById('theoryCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);

  // Colors
  const colors = {
    sent:   '#1f5ca8',
    acked:  '#1a7a3c',
    lost:   '#c0201a',
    retx:   '#d45d00',
    navy:   '#1a2a4a',
    muted:  '#8899aa'
  };

  const SENDER_Y = 48, RECV_Y = 162, FRAME_W = 44, FRAME_H = 26, START_X = 50;

  // Labels
  ctx.font = 'bold 13px Source Sans 3, sans-serif';
  ctx.fillStyle = colors.navy;
  ctx.fillText('Sender', 10, SENDER_Y + 10);
  ctx.fillText('Receiver', 10, RECV_Y + 10);

  // Horizontal timelines
  ctx.strokeStyle = '#c0cfe6';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(85, SENDER_Y + 6); ctx.lineTo(W - 10, SENDER_Y + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(85, RECV_Y + 6); ctx.lineTo(W - 10, RECV_Y + 6); ctx.stroke();
  ctx.setLineDash([]);

  // Frames 0-5
  const frames = [
    { id: 0, x: 100, color: colors.acked, label: '0', tag: 'ACK' },
    { id: 1, x: 155, color: colors.acked, label: '1', tag: 'ACK' },
    { id: 2, x: 210, color: colors.lost,  label: '2', tag: 'LOST' },
    { id: 3, x: 265, color: colors.muted, label: '3', tag: 'DISC' },
    { id: 4, x: 320, color: colors.muted, label: '4', tag: 'DISC' },
    { id: 5, x: 430, color: colors.retx,  label: '2*', tag: 'RETX' },
    { id: 6, x: 485, color: colors.retx,  label: '3*', tag: 'RETX' },
    { id: 7, x: 540, color: colors.retx,  label: '4*', tag: 'RETX' },
  ];

  frames.forEach(f => {
    // Draw frame at sender
    ctx.fillStyle = f.color;
    ctx.fillRect(f.x, SENDER_Y - 6, FRAME_W - 4, FRAME_H);
    ctx.strokeStyle = 'rgba(0,0,0,.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(f.x, SENDER_Y - 6, FRAME_W - 4, FRAME_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(f.label, f.x + (FRAME_W-4)/2, SENDER_Y + 9);

    // Arrow down (except lost/discarded)
    if (f.color !== colors.muted && f.color !== colors.lost) {
      drawArrow(ctx, f.x + (FRAME_W-4)/2, SENDER_Y + FRAME_H - 6, f.x + (FRAME_W-4)/2 + 20, RECV_Y - 8, f.color);
    } else if (f.color === colors.lost) {
      // dashed red arrow - lost mid way
      drawDashedArrow(ctx, f.x + (FRAME_W-4)/2, SENDER_Y + FRAME_H - 6, f.x + (FRAME_W-4)/2 + 10, SENDER_Y + 70, f.color);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✕', f.x + (FRAME_W-4)/2 + 11, SENDER_Y + 80);
    }

    // Tag below
    ctx.fillStyle = f.color;
    ctx.font = '9px Source Sans 3, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.tag, f.x + (FRAME_W-4)/2, RECV_Y + 26);
  });

  // ACK arrows coming back for 0 and 1
  [frames[0], frames[1]].forEach(f => {
    drawArrow(ctx, f.x + (FRAME_W-4)/2 + 26, RECV_Y - 4, f.x + (FRAME_W-4)/2 + 42, SENDER_Y + FRAME_H, colors.acked, true);
  });

  // Retransmission bracket
  ctx.strokeStyle = colors.retx;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(418, SENDER_Y + 35);
  ctx.lineTo(418, SENDER_Y + 45);
  ctx.lineTo(600, SENDER_Y + 45);
  ctx.lineTo(600, SENDER_Y + 35);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = colors.retx;
  ctx.font = '9.5px Source Sans 3, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Retransmit from frame 2', 509, SENDER_Y + 58);

  // Timeout label
  ctx.fillStyle = '#8b2a00';
  ctx.font = 'bold 9.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TIMEOUT', 363, SENDER_Y + 20);

  // Reset
  ctx.textAlign = 'left';
}

function drawArrow(ctx, x1, y1, x2, y2, color, dashed = false) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;
  if (dashed) ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const hl = 7;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hl * Math.cos(angle - .4), y2 - hl * Math.sin(angle - .4));
  ctx.lineTo(x2 - hl * Math.cos(angle + .4), y2 - hl * Math.sin(angle + .4));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawDashedArrow(ctx, x1, y1, x2, y2, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// Draw theory diagram on first load
setTimeout(drawTheoryDiagram, 300);

/* ===================================================
   3. QUIZ ENGINE
=================================================== */
const pretestAnswers  = { pre_q1: 'b', pre_q2: 'c', pre_q3: 'c', pre_q4: 'b', pre_q5: 'b', pre_q6: 'c' };
const posttestAnswers = { post_q1: 'b', post_q2: 'b', post_q3: 'b', post_q4: 'b', post_q5: 'b', post_q6: 'c', post_q7: 'c' };

function submitQuiz(formId, correctAnswers, resultId) {
  const form = document.getElementById(formId);
  const resultDiv = document.getElementById(resultId);
  let score = 0, total = Object.keys(correctAnswers).length;
  let html = '<p style="font-weight:700;margin-bottom:.6rem;">Results:</p><ul style="list-style:none;padding:0">';

  Object.entries(correctAnswers).forEach(([name, correct], idx) => {
    const selected = form.querySelector(`input[name="${name}"]:checked`);
    const userAns = selected ? selected.value : null;
    const isCorrect = userAns === correct;
    if (isCorrect) score++;
    const mark = isCorrect
      ? '<span class="correct-mark">✓ Correct</span>'
      : `<span class="incorrect-mark">✗ Incorrect</span> (Correct: ${correct.toUpperCase()})`;
    html += `<li style="margin-bottom:.35rem">Q${idx + 1}: ${mark}</li>`;
  });
  html += `</ul><p style="margin-top:.8rem;font-size:1rem;font-weight:700">Score: ${score} / ${total}</p>`;

  resultDiv.innerHTML = html;
  resultDiv.className = 'quiz-result show ' + (score >= Math.ceil(total * 0.6) ? 'pass' : 'fail');
}

/* ===================================================
   4. FEEDBACK
=================================================== */
function submitFeedback() {
  const name   = document.getElementById('fbName').value.trim();
  const rating = document.getElementById('fbRating').value;
  if (!name) { alert('Please enter your name.'); return; }
  if (!rating) { alert('Please select a rating.'); return; }
  document.getElementById('feedbackForm').style.display = 'none';
  document.getElementById('feedbackSuccess').style.display = 'block';
}

/* ===================================================
   5. SIMULATION – Go-Back-N ARQ
=================================================== */
const SIM = {
  totalFrames: 10,
  windowSize:  4,
  lostFrame:   3,
  speed:       800,

  base:        0,
  nextSeq:     0,
  lastAck:     -1,
  retxCount:   0,

  frames: [],       // array of frame state objects
  packets: [],      // animated packets on canvas
  running: false,
  paused:  false,
  simTimer: null,
  lossIntroduced: false,
  done: false,

  // Canvas rendering state
  canvas: null,
  ctx:    null,
  animFrame: null,
};

// Frame state: 'unsent' | 'sending' | 'sent' | 'acked' | 'lost' | 'retx'
function initFrames() {
  SIM.frames = [];
  for (let i = 0; i < SIM.totalFrames; i++) {
    SIM.frames.push({ id: i, state: 'unsent' });
  }
}

// ---- Layout constants ----
const C = {
  senderY:   56,
  receiverY: 228,
  leftPad:   90,
  slotW:     54,
  frameH:    26,
  frameW:    44,
};

function getFrameX(id) {
  return C.leftPad + id * C.slotW;
}

// ---- Colors ----
const FC = {
  unsent:  '#d8e0ec',
  sending: '#5b8ecc',
  sent:    '#1f5ca8',
  acked:   '#1a7a3c',
  lost:    '#c0201a',
  retx:    '#d45d00',
  window:  'rgba(124,77,204,0.18)',
  ackArrow:'#1a7a3c',
  frameArrow: '#2a5aaa',
};

function initCanvas() {
  SIM.canvas = document.getElementById('simCanvas');
  SIM.ctx    = SIM.canvas.getContext('2d');
}

function drawSimFrame() {
  if (!SIM.canvas) return;
  const ctx = SIM.ctx;
  const W = SIM.canvas.width, H = SIM.canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);

  // Sender / Receiver labels
  ctx.font = 'bold 13px Source Sans 3, sans-serif';
  ctx.fillStyle = '#1a2a4a';
  ctx.fillText('Sender', 10, C.senderY + 14);
  ctx.fillText('Receiver', 10, C.receiverY + 14);

  // Timelines
  ctx.strokeStyle = '#c0cfe6';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(C.leftPad - 10, C.senderY + 10); ctx.lineTo(W - 10, C.senderY + 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(C.leftPad - 10, C.receiverY + 10); ctx.lineTo(W - 10, C.receiverY + 10); ctx.stroke();
  ctx.setLineDash([]);

  // Window highlight
  if (SIM.running || SIM.done) {
    const winStart = SIM.base;
    const winEnd   = Math.min(SIM.base + SIM.windowSize - 1, SIM.totalFrames - 1);
    const wx = getFrameX(winStart) - 3;
    const ww = (winEnd - winStart + 1) * C.slotW;
    ctx.fillStyle = FC.window;
    ctx.fillRect(wx, C.senderY - 12, ww, C.frameH + 24);
    ctx.strokeStyle = '#7c4dcc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wx, C.senderY - 12, ww, C.frameH + 24);
    ctx.fillStyle = '#7c4dcc';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Window', wx + ww / 2, C.senderY - 14);
    ctx.textAlign = 'left';
  }

  // Draw frame slots at sender
  SIM.frames.forEach(f => {
    const x = getFrameX(f.id);
    if (x + C.frameW > W - 5) return;
    const col = FC[f.state] || FC.unsent;
    ctx.fillStyle = col;
    ctx.fillRect(x, C.senderY - 3, C.frameW, C.frameH);
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, C.senderY - 3, C.frameW, C.frameH);
    ctx.fillStyle = f.state === 'unsent' ? '#8899aa' : '#fff';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(f.id, x + C.frameW / 2, C.senderY + 12);
    ctx.textAlign = 'left';
  });

  // Draw receiver buffer (just accepted frames)
  SIM.frames.forEach(f => {
    if (f.state !== 'acked') return;
    const x = getFrameX(f.id);
    if (x + C.frameW > W - 5) return;
    ctx.fillStyle = FC.acked;
    ctx.fillRect(x, C.receiverY - 3, C.frameW, C.frameH);
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, C.receiverY - 3, C.frameW, C.frameH);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(f.id, x + C.frameW / 2, C.receiverY + 12);
    ctx.textAlign = 'left';
  });

  // Draw animated packets
  SIM.packets.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    const rx = p.startX + (p.endX - p.startX) * p.progress;
    const ry = p.startY + (p.endY - p.startY) * p.progress;
    if (p.isAck) {
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('A' + p.id, rx, ry + 3);
    } else {
      ctx.fillRect(rx - 14, ry - 10, 28, 20);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.isRetx ? p.id + '*' : p.id, rx, ry + 4);
    }
    ctx.restore();
    ctx.textAlign = 'left';
  });

  // Base pointer
  if (SIM.running || SIM.done) {
    const bx = getFrameX(Math.min(SIM.base, SIM.totalFrames - 1));
    ctx.fillStyle = '#7c4dcc';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲ base', bx + C.frameW / 2, C.senderY + C.frameH + 14);
    ctx.textAlign = 'left';
  }
}

// ---- Packet animation ----
function addPacket(frameId, fromSender, isRetx, color) {
  const x = getFrameX(frameId) + C.frameW / 2;
  SIM.packets.push({
    id:       frameId,
    startX:   x,
    endX:     x + (fromSender ? 25 : -20),
    startY:   fromSender ? C.senderY + C.frameH / 2 : C.receiverY + C.frameH / 2,
    endY:     fromSender ? C.receiverY - 5 : C.senderY + C.frameH + 5,
    progress: 0,
    alpha:    1,
    color:    color,
    isAck:    !fromSender,
    isRetx:   isRetx,
    done:     false,
    speed:    0.04,
  });
}

function tickPackets() {
  SIM.packets = SIM.packets.filter(p => !p.done);
  SIM.packets.forEach(p => {
    p.progress += p.speed;
    if (p.progress >= 1) { p.progress = 1; p.alpha -= 0.15; if (p.alpha <= 0) p.done = true; }
  });
}

// ---- Log ----
function log(msg, cls) {
  const el = document.getElementById('eventLog');
  const div = document.createElement('div');
  div.className = cls || 'log-info';
  div.textContent = msg;
  el.appendChild(div);
  el.scrollTop = el.scrollHeight;
}

function clearLog() {
  document.getElementById('eventLog').innerHTML = '';
}

// ---- Status update ----
function updateStatus() {
  document.getElementById('statBase').textContent  = SIM.base;
  document.getElementById('statNext').textContent  = SIM.nextSeq;
  document.getElementById('statWin').textContent   = SIM.windowSize;
  document.getElementById('statAck').textContent   = SIM.lastAck >= 0 ? SIM.lastAck : '–';
  document.getElementById('statLost').textContent  = SIM.lossIntroduced ? SIM.lostFrame : '–';
  document.getElementById('statRetx').textContent  = SIM.retxCount;
  document.getElementById('statStatus').textContent = SIM.done ? 'Complete' : (SIM.paused ? 'Paused' : (SIM.running ? 'Running' : 'Idle'));
}

// ---- Main simulation step ----
let simStepIndex = 0;
let simSteps = [];

function buildSimSteps() {
  simSteps = [];
  const W = SIM.windowSize;
  const N = SIM.totalFrames;
  const lost = SIM.lossIntroduced ? SIM.lostFrame : -1;
  let base = 0, next = 0, acked = 0;
  let retxPhase = false;

  // Build sequence of events
  while (acked < N) {
    // Phase: send up to window
    while (next < N && next < base + W) {
      simSteps.push({ type: 'send', frame: next, retx: retxPhase });
      next++;
    }
    // Simulate receiving and ACKing
    if (lost >= 0 && base <= lost && lost < next && !retxPhase) {
      // Frames before lost get acked
      for (let i = base; i < lost; i++) {
        simSteps.push({ type: 'ack', frame: i });
      }
      // lost frame – timeout event
      simSteps.push({ type: 'timeout', frame: lost });
      // Discard out of order
      for (let i = lost + 1; i < next; i++) {
        simSteps.push({ type: 'discard', frame: i });
      }
      // Retransmit
      retxPhase = true;
      base = lost;
      next = lost;
      // Send window again from lost
      while (next < N && next < base + W) {
        simSteps.push({ type: 'send', frame: next, retx: true });
        next++;
      }
      // Ack them all
      for (let i = base; i < next; i++) {
        simSteps.push({ type: 'ack', frame: i });
        acked = i + 1;
      }
      base = acked;
    } else {
      for (let i = base; i < next; i++) {
        simSteps.push({ type: 'ack', frame: i });
        acked = i + 1;
      }
      base = acked;
    }
  }
  simSteps.push({ type: 'done' });
}

function processStep() {
  if (SIM.paused || !SIM.running) return;
  if (simStepIndex >= simSteps.length) return;

  const step = simSteps[simStepIndex++];

  if (step.type === 'send') {
    SIM.frames[step.frame].state = step.retx ? 'retx' : 'sent';
    SIM.nextSeq = step.frame + 1;
    addPacket(step.frame, true, step.retx, step.retx ? FC.retx : FC.sent);
    if (step.retx) {
      SIM.retxCount++;
      log(`↻ Retransmitting frame ${step.frame}`, 'log-retx');
    } else {
      log(`→ Frame ${step.frame} sent`, 'log-send');
    }
  } else if (step.type === 'ack') {
    SIM.frames[step.frame].state = 'acked';
    SIM.lastAck = step.frame + 1;
    SIM.base = step.frame + 1;
    addPacket(step.frame, false, false, FC.ackArrow);
    log(`← ACK ${step.frame + 1} received (frames 0–${step.frame} OK)`, 'log-ack');
  } else if (step.type === 'timeout') {
    SIM.frames[step.frame].state = 'lost';
    log(`✕ Frame ${step.frame} LOST`, 'log-lost');
    log(`⏱ Timeout! Retransmitting from frame ${step.frame}`, 'log-timeout');
  } else if (step.type === 'discard') {
    // Frame arrives out of order – receiver discards
    log(`⊘ Frame ${step.frame} discarded (out of order)`, 'log-info');
  } else if (step.type === 'done') {
    SIM.done = true;
    SIM.running = false;
    clearInterval(SIM.simTimer);
    log(`✔ All ${SIM.totalFrames} frames acknowledged successfully.`, 'log-done');
    document.getElementById('btnStart').disabled = true;
    document.getElementById('btnPause').disabled = true;
  }

  updateStatus();
}

// ---- Animation loop ----
function animLoop() {
  tickPackets();
  drawSimFrame();
  SIM.animFrame = requestAnimationFrame(animLoop);
}

// ---- Public controls ----
function simStart() {
  simReset();
  SIM.totalFrames = parseInt(document.getElementById('simTotalFrames').value) || 10;
  SIM.windowSize  = parseInt(document.getElementById('simWindowSize').value)  || 4;
  SIM.lostFrame   = parseInt(document.getElementById('simLostFrame').value);
  SIM.lossIntroduced = !isNaN(SIM.lostFrame) && SIM.lostFrame >= 0 && SIM.lostFrame < SIM.totalFrames;
  SIM.speed       = parseInt(document.getElementById('simSpeed').value) || 800;

  // Clamp window size
  SIM.windowSize = Math.min(SIM.windowSize, SIM.totalFrames);

  initFrames();
  buildSimSteps();
  simStepIndex = 0;

  SIM.base = 0;
  SIM.nextSeq = 0;
  SIM.lastAck = -1;
  SIM.retxCount = 0;
  SIM.running = true;
  SIM.paused  = false;
  SIM.done    = false;
  SIM.packets = [];

  if (!SIM.canvas) initCanvas();
  cancelAnimationFrame(SIM.animFrame);
  animLoop();

  clearLog();
  log(`Simulation started: ${SIM.totalFrames} frames, window=${SIM.windowSize}, lost=${SIM.lossIntroduced ? SIM.lostFrame : 'none'}`, 'log-info');

  document.getElementById('btnStart').disabled  = true;
  document.getElementById('btnPause').disabled  = false;
  document.getElementById('btnResume').disabled = true;
  updateStatus();

  SIM.simTimer = setInterval(processStep, SIM.speed);
}

function simPause() {
  SIM.paused = true;
  document.getElementById('btnPause').disabled  = true;
  document.getElementById('btnResume').disabled = false;
  updateStatus();
  log('⏸ Simulation paused.', 'log-info');
}

function simResume() {
  SIM.paused = false;
  document.getElementById('btnPause').disabled  = false;
  document.getElementById('btnResume').disabled = true;
  updateStatus();
  log('▶ Simulation resumed.', 'log-info');
}

function simReset() {
  clearInterval(SIM.simTimer);
  cancelAnimationFrame(SIM.animFrame);
  SIM.running = false;
  SIM.paused  = false;
  SIM.done    = false;
  SIM.base    = 0;
  SIM.nextSeq = 0;
  SIM.lastAck = -1;
  SIM.retxCount = 0;
  SIM.packets = [];
  SIM.lossIntroduced = false;
  simStepIndex = 0;
  simSteps = [];
  SIM.frames = [];

  document.getElementById('btnStart').disabled  = false;
  document.getElementById('btnPause').disabled  = true;
  document.getElementById('btnResume').disabled = true;

  if (!SIM.canvas) initCanvas();
  initFrames();
  drawSimFrame();
  updateStatus();
  clearLog();
  document.getElementById('statStatus').textContent = 'Idle';
}

function simIntroduceLoss() {
  if (!SIM.running) { alert('Start the simulation first, then introduce a loss.'); return; }
  const lf = parseInt(document.getElementById('simLostFrame').value);
  if (isNaN(lf) || lf < 0 || lf >= SIM.totalFrames) { alert('Enter a valid frame number in the Lost Frame # field first.'); return; }
  SIM.lostFrame = lf;
  SIM.lossIntroduced = true;
  log(`⚡ Frame loss introduced at frame ${lf}`, 'log-lost');
  updateStatus();
}

// ---- Init on load ----
window.addEventListener('load', () => {
  initCanvas();
  initFrames();
  drawSimFrame();
  updateStatus();
  document.getElementById('btnPause').disabled  = true;
  document.getElementById('btnResume').disabled = true;
  drawTheoryDiagram();
});
