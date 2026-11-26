// ============================================================
// F.M.R. GAME - LAS 4 ETAPAS (MODO DIFÍCIL + GRÁFICOS INMERSIVOS + MÓVIL)
// ============================================================

// ------------------------------------------------------------
// ETAPA 1: MOTO EN TINGO MARÍA (45-58 km/h - CÁMARA PIXEL-ART DEL BOLSILLO)
// ------------------------------------------------------------
class MotoStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 155;
    this.sergioY = 252;
    this.roadTop = 180;
    this.roadBottom = 332;

    this.distance = 0;
    this.targetDistance = 1350; // Más largo e intenso
    this.lives = 3;
    this.invuln = 0;
    this.oilSlipTimer = 0;
    this.oilDriftDir = 1;

    // Celular en el bolsillo (h = 1.2 m)
    this.pocketSlip = 0.22;
    this.pushAnim = 0;

    // Notificaciones entrantes ("BZZT!") que hacen vibrar y subir más rápido el celular!
    this.buzzTimer = 4.5;
    this.buzzActive = 0;

    this.timer = 0;
    this.scrollX = 0;
    this.wheelTimer = 0;
    this.obstacles = [];
    this.rainDrops = [];
    this.spawnTimer = 0.7;
    this.popups = [];

    this.fallingPhone = null;
    this.shake = 0;

    for (let i = 0; i < 36; i++) {
      this.rainDrops.push({ x: Math.random() * this.W, y: Math.random() * this.H });
    }
  }

  onAction() {
    if (this.fallingPhone) return;
    if (this.pocketSlip > 0.02) {
      this.pocketSlip = Math.max(0, this.pocketSlip - 0.19);
      this.pushAnim = 0.22;
      if (this.buzzActive > 0 && this.pocketSlip < 0.25) {
        this.buzzActive = 0; // Silencia la vibración al hundirlo bien!
      }
      window.audio.sfxPocketPush();
    }
  }

  update(dt, input) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);

    // Tiro parabólico fatal si el celular llega al 100% de salida
    if (this.fallingPhone) {
      const fp = this.fallingPhone;
      fp.t += dt * 1.45;
      fp.x = fp.startX - fp.vx * fp.t * 9;
      fp.y = fp.startY + 0.5 * 9.8 * (fp.t * fp.t) * 62;
      fp.trail.push({ x: fp.x, y: fp.y });
      if (fp.y >= this.sergioY + 30 && !fp.impacted) {
        fp.impacted = true;
        fp.y = this.sergioY + 30;
        window.audio.sfxBump();
        this.shake = 9;
        setTimeout(() => {
          this.game.triggerGameOver(
            '¡EL CELULAR VOLÓ DEL BOLSILLO EN PARÁBOLA!',
            'Impacto desde h = 1.2 m: vy = 4.85 m/s | v_total = 13.41 m/s. Vigila la BOLSILLO CAM arriba a la derecha y mételo con ACCIÓN/TAP.'
          );
        }, 1200);
      }
      return;
    }

    // Dificultad progresiva de velocidad en Tingo María
    const progress = this.distance / this.targetDistance;
    const worldSpeed = 265 + progress * 95;

    // Derrape si pisó aceite en la pista
    const moveSpeed = 172;
    if (this.oilSlipTimer > 0) {
      this.oilSlipTimer -= dt;
      this.sergioY += this.oilDriftDir * 95 * dt;
    }

    if (input.up) this.sergioY -= moveSpeed * dt;
    if (input.down) this.sergioY += moveSpeed * dt;
    if (input.left) this.sergioX -= moveSpeed * 0.85 * dt;
    if (input.right) this.sergioX += moveSpeed * 0.85 * dt;

    this.sergioY = Math.max(this.roadTop + 12, Math.min(this.roadBottom - 16, this.sergioY));
    this.sergioX = Math.max(85, Math.min(350, this.sergioX));

    this.scrollX += worldSpeed * dt;
    this.distance += (34 + progress * 10) * dt;
    this.wheelTimer += dt * 18;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.pushAnim > 0) this.pushAnim -= dt;

    // Vibración por notificaciones entrantes ("BZZT!")
    this.buzzTimer -= dt;
    if (this.buzzTimer <= 0) {
      this.buzzTimer = 5.2 + Math.random() * 2.8;
      this.buzzActive = 2.4;
      window.audio.sfxAlert();
      this.popups.push({
        x: this.sergioX,
        y: this.sergioY - 54,
        text: '¡VIBRA EL CELULAR! ¡SE RESBALA!',
        color: '#ff4d88',
        life: 1.1
      });
    }
    if (this.buzzActive > 0) this.buzzActive -= dt;

    // Subida continua del celular fuera del bolsillo (más rápida que antes y doble cuando vibra!)
    let slipRate = 0.175 + progress * 0.095;
    if (this.buzzActive > 0) slipRate += 0.145;
    if (progress > 0.42) slipRate += 0.025; // lluvia selvática
    this.pocketSlip += slipRate * dt;

    if (this.pocketSlip >= 1.0) {
      this.pocketSlip = 1.0;
      window.audio.sfxLose();
      this.fallingPhone = {
        startX: this.sergioX - 18,
        startY: this.sergioY - 22,
        x: this.sergioX - 18,
        y: this.sergioY - 22,
        vx: 12.5,
        t: 0,
        impacted: false,
        trail: []
      };
      return;
    }

    // Generación más densa de obstáculos + mototaxis que cambian de carril + manchas de aceite
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.44, 0.78 - progress * 0.26) + Math.random() * 0.28;
      const roll = Math.random();
      const oy = this.roadTop + 18 + Math.random() * (this.roadBottom - this.roadTop - 36);
      if (roll < 0.28) {
        this.obstacles.push({ type: 'bache', x: this.W + 40, y: oy, w: 38, h: 16, speed: worldSpeed, vy: 0 });
      } else if (roll < 0.48) {
        this.obstacles.push({ type: 'rompemuelle', x: this.W + 40, y: oy, w: 22, h: 48, speed: worldSpeed, vy: 0 });
      } else if (roll < 0.66) {
        this.obstacles.push({ type: 'aceite', x: this.W + 40, y: oy, w: 36, h: 18, speed: worldSpeed, vy: 0 });
      } else {
        // Mototaxi kamikaze que zigzaguea entre carriles!
        const vy = (Math.random() < 0.65 ? (Math.random() < 0.5 ? -52 : 52) : 0);
        this.obstacles.push({ type: 'mototaxi', x: this.W + 55, y: oy, w: 46, h: 28, speed: worldSpeed + 85, vy });
      }
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= o.speed * dt;
      if (o.vy) {
        o.y += o.vy * dt;
        if (o.y < this.roadTop + 18 || o.y > this.roadBottom - 18) o.vy *= -1;
      }

      if (
        this.invuln <= 0 &&
        Math.abs(this.sergioX - o.x) < (25 + o.w * 0.42) &&
        Math.abs((this.sergioY + 12) - o.y) < (13 + o.h * 0.42)
      ) {
        window.audio.sfxBump();
        this.shake = 8;

        if (o.type === 'mototaxi') {
          this.invuln = 1.05;
          this.lives--;
          this.pocketSlip = Math.min(0.98, this.pocketSlip + 0.30);
          this.popups.push({ x: this.sergioX, y: this.sergioY - 52, text: '¡MOTOTAXI SALVAJE!', color: '#ff4d6d', life: 0.9 });
          if (this.lives <= 0) {
            this.game.triggerGameOver(
              '¡TE DESPISTÓ UN MOTOTAXI EN TINGO MARÍA!',
              'Las mototaxis con luz amarilla cambian de carril. Esquívalas mientras hundes el celular en el bolsillo.'
            );
            return;
          }
        } else if (o.type === 'aceite') {
          this.oilSlipTimer = 0.85;
          this.oilDriftDir = Math.random() < 0.5 ? -1 : 1;
          this.pocketSlip = Math.min(0.98, this.pocketSlip + 0.22);
          this.popups.push({ x: this.sergioX, y: this.sergioY - 52, text: '¡ACEITE! ¡PATINA LA MOTO!', color: '#c77dff', life: 0.85 });
        } else {
          this.invuln = 0.45;
          this.pocketSlip = Math.min(1.0, this.pocketSlip + 0.33);
          this.popups.push({ x: this.sergioX, y: this.sergioY - 52, text: '¡BACHE FUERTE! ¡EL CELULAR!', color: '#ffd43b', life: 0.85 });
        }
        this.obstacles.splice(i, 1);
        continue;
      }

      if (o.x < -80) this.obstacles.splice(i, 1);
    }

    // Lluvia selvática desde el 42% del recorrido
    if (progress > 0.42) {
      this.rainDrops.forEach((r) => {
        r.x -= 190 * dt;
        r.y += 340 * dt;
        if (r.y > this.H) {
          r.y = -10;
          r.x = Math.random() * (this.W + 120);
        }
      });
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 28 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.distance >= this.targetDistance) {
      this.game.completeStage(1, {
        bonusText: '¡Dominaste la lluvia, las mototaxis y salvaste tu celular dentro del bolsillo en Tingo María!'
      });
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    const raining = (this.distance / this.targetDistance) > 0.42;

    // Cielo selvático (se oscurece cuando empieza el aguacero de Tingo María)
    PixelArt.rect(ctx, 0, 0, this.W, 130, raining ? '#3d5a80' : '#6ec6ff');
    PixelArt.rect(ctx, 0, 80, this.W, 55, raining ? '#5c7a99' : '#9be0ff');

    for (let i = 0; i < 5; i++) {
      const mx = ((i * 190) - (this.scrollX * 0.12) % 190);
      PixelArt.rect(ctx, mx, 82, 140, 50, '#2d6a4f');
      PixelArt.rect(ctx, mx + 24, 66, 90, 20, '#40916c');
    }

    for (let i = 0; i < 4; i++) {
      const bx = ((i * 240) - (this.scrollX * 0.45) % 960);
      const drawX = bx < -220 ? bx + 960 : bx;
      PixelArt.rect(ctx, drawX, 102, 130, 56, '#d8ccb8');
      PixelArt.rect(ctx, drawX + 10, 110, 110, 14, '#0c7c99');
      PixelArt.text(ctx, i % 2 === 0 ? 'CAYERIACO' : 'BODEGA SELVA', drawX + 65, 113, 7, '#ffffff', 'center', null);
      PixelArt.rect(ctx, drawX + 16, 128, 36, 30, '#52796f');
      PixelArt.rect(ctx, drawX + 68, 128, 42, 30, '#52796f');
    }

    PixelArt.rect(ctx, 0, 152, this.W, 26, '#52b788');
    PixelArt.rect(ctx, 0, 174, this.W, 6, '#f5b942');
    for (let i = 0; i < 6; i++) {
      let px = ((i * 135) - (this.scrollX * 0.75) % 810);
      if (px < -60) px += 810;
      PixelArt.drawPalm(ctx, px, 170);
    }

    let signX = 520 - (this.scrollX * 0.75) % 900;
    if (signX < -180) signX += 900;
    PixelArt.rect(ctx, signX + 115, 78, 6, 96, '#adb5bd');
    PixelArt.rect(ctx, signX, 82, 120, 24, '#1b7a43');
    PixelArt.rect(ctx, signX + 2, 84, 116, 20, '#259655');
    PixelArt.text(ctx, 'Tingo María', signX + 60, 90, 8, '#ffffff', 'center', '#0b3d20');

    // Pista
    PixelArt.rect(ctx, 0, this.roadTop, this.W, this.roadBottom - this.roadTop, '#3b3e47');
    PixelArt.rect(ctx, 0, this.roadBottom, this.W, this.H - this.roadBottom, '#2a2733');

    for (let i = 0; i < 9; i++) {
      const lx = ((i * 90) - this.scrollX % 90);
      PixelArt.rect(ctx, lx, 228, 46, 4, '#dcdcdc');
      PixelArt.rect(ctx, lx + 20, 280, 46, 4, '#dcdcdc');
    }

    // Obstáculos
    this.obstacles.forEach((o) => {
      if (o.type === 'bache') {
        PixelArt.rect(ctx, o.x - 19, o.y - 8, 38, 16, '#15161a');
        PixelArt.rect(ctx, o.x - 14, o.y - 5, 28, 10, '#252730');
      } else if (o.type === 'aceite') {
        PixelArt.rect(ctx, o.x - 18, o.y - 8, 36, 16, '#191226');
        PixelArt.rect(ctx, o.x - 10, o.y - 4, 20, 8, '#5a189a');
      } else if (o.type === 'rompemuelle') {
        for (let s = -22; s < 22; s += 8) {
          PixelArt.rect(ctx, o.x - 8, o.y + s, 16, 5, '#ffd43b');
          PixelArt.rect(ctx, o.x - 8, o.y + s + 5, 16, 3, '#1a1a1a');
        }
      } else if (o.type === 'mototaxi') {
        PixelArt.drawMototaxi(ctx, o.x, o.y, Boolean(o.vy && Math.floor(this.timer * 10) % 2 === 0));
      }
    });

    if (this.invuln <= 0 || Math.floor(this.invuln * 16) % 2 === 0) {
      PixelArt.drawSergioMoto(ctx, this.sergioX, this.sergioY, this.fallingPhone ? 0 : this.pocketSlip, Math.floor(this.wheelTimer));
    }

    // Lluvia selvática en pantalla
    if (raining) {
      this.rainDrops.forEach((r) => {
        PixelArt.rect(ctx, r.x, r.y, 2, 9, 'rgba(174, 226, 255, 0.65)');
      });
    }

    // Parábola física si perdió el celular
    if (this.fallingPhone) {
      const fp = this.fallingPhone;
      fp.trail.forEach((pt) => PixelArt.rect(ctx, pt.x, pt.y, 3, 3, '#ffffff'));
      PixelArt.rect(ctx, fp.x - 5, fp.y - 8, 10, 16, '#111622');
      PixelArt.rect(ctx, fp.x - 3, fp.y - 6, 6, 12, '#ff3b5c');
      PixelArt.panel(ctx, 115, 88, 370, 56, '#240812', '#ff3b5c');
      PixelArt.text(ctx, '¡MOVIMIENTO PARABÓLICO FATAL!', 300, 98, 9, '#ffd43b', 'center');
      PixelArt.text(ctx, 'h=1.2m | vy=4.85 m/s | v_tot=13.41 m/s', 300, 118, 8, '#ffffff', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    // ---------------- HUD GRÁFICO PIXEL-ART ----------------
    // 1. Mini-ruta ilustrada con motito avanzando hacia la palmera de meta + Cascos/Vidas
    PixelArt.panel(ctx, 8, 6, 268, 52, '#141024', '#f5b942');
    PixelArt.text(ctx, 'RUTA TINGO MARÍA', 18, 13, 7, '#f5b942');
    // Corazones pixelados
    for (let h = 0; h < 3; h++) {
      PixelArt.text(ctx, '♥', 198 + h * 20, 12, 10, h < this.lives ? '#ff3b5c' : '#3a2e4d');
    }
    // Carretera miniatura con moto e ícono de meta
    PixelArt.rect(ctx, 18, 31, 225, 14, '#323642');
    const prog = Math.min(1, this.distance / this.targetDistance);
    const miniMotoX = Math.round(22 + prog * 198);
    PixelArt.rect(ctx, miniMotoX, 33, 14, 9, '#38e54d');
    PixelArt.rect(ctx, miniMotoX + 3, 28, 6, 6, '#191921');
    PixelArt.rect(ctx, 246, 26, 16, 18, '#2b8a3e'); // palmera meta

    // 2. WIDGET PIXEL-ART DEL BOLSILLO DE JEAN Y MANO METIENDO EL CELULAR!
    PixelArt.drawPocketWidget(ctx, 500, 6, this.pocketSlip, this.pushAnim, this.buzzActive > 0, this.timer);

    // 3. Velocímetro analógico-digital abajo derecha
    const curKmh = Math.round(45 + prog * 13);
    PixelArt.panel(ctx, 522, 298, 110, 54, '#14161d', '#8f96a3');
    PixelArt.text(ctx, raining ? 'LLUVIA SELVA' : 'VELOCIDAD', 577, 305, 6, raining ? '#6be2ff' : '#aeb5c4', 'center');
    PixelArt.text(ctx, `${curKmh} km/h`, 577, 319, 10, '#38e54d', 'center');
    PixelArt.text(ctx, 'vx = 12.5 m/s', 577, 336, 6, '#ffd43b', 'center');

    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 2: POLLERÍA "EL GORDITO" (BALANCEADA + TACLEADA ARREGLADA SIN BUG)
// ------------------------------------------------------------
class PolloStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.phase = 'intro';
    this.introTimer = 1.5;

    this.lanes = [216, 262, 308];
    this.laneIndex = 1;
    this.sergioY = this.lanes[1];
    this.sergioX = 115;

    this.thiefLane = 1;
    this.thiefLaneTimer = 1.45;
    this.thiefThrowTimer = 2.4;
    this.thiefSprintTimer = 6.0;
    this.thiefSprinting = 0;

    this.gapMeters = 10.5;
    this.traveledMeters = 0;
    this.thiefSpeed = 5.55;
    this.sergioSpeed = 6.85;
    this.mass = 90;

    this.stamina = 100;
    this.exhaustedTimer = 0;
    this.maxTime = 48;
    this.timeLeft = this.maxTime;

    this.timer = 0;
    this.scrollX = 0;
    this.animFrame = 0;
    this.tackleTimer = 0;
    this.stumbleTimer = 0;
    this.obstacles = [];
    this.items = [];
    this.spawnTimer = 0.92;
    this.popups = [];
    this.shake = 0;
  }

  onKeyTap(code) {
    if (this.phase !== 'chase') return;
    if (code === 'ArrowUp' || code === 'KeyW') {
      this.laneIndex = Math.max(0, this.laneIndex - 1);
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.laneIndex = Math.min(2, this.laneIndex + 1);
    }
  }

  triggerTackleNow() {
    // Alineación magnética limpia al carril del choro para que NUNCA falle por el mismo botón!
    this.laneIndex = this.thiefLane;
    this.sergioY = this.lanes[this.thiefLane];
    this.phase = 'tackle';
    this.tackleTimer = 1.3;
    this.shake = 9;
    window.audio.sfxTackle();
    this.popups.push({
      x: this.sergioX + 55,
      y: this.sergioY - 52,
      text: '¡¡TACLEADA DE 2880 JOULES!!',
      color: '#38e54d',
      life: 1.2
    });
  }

  onAction(canvasX, canvasY) {
    if (this.phase === 'intro' || this.phase === 'tackle') return;

    // Si toca el botón verde "¡TACLEAR!" en pantalla cuando ya está cerca -> tacleada directa!
    if (
      this.gapMeters <= 3.6 &&
      typeof canvasX === 'number' &&
      typeof canvasY === 'number' &&
      canvasX >= 455 &&
      canvasY >= 120 &&
      canvasY <= 185
    ) {
      this.triggerTackleNow();
      return;
    }

    // Tocar un carril en pantalla cambia suavemente a ese carril
    if (typeof canvasY === 'number' && canvasY >= 195 && typeof canvasX === 'number' && canvasX < 450) {
      if (canvasY < 240) this.laneIndex = 0;
      else if (canvasY < 286) this.laneIndex = 1;
      else this.laneIndex = 2;
    }

    // TACLEADA ARREGLADA SIN PENALIZACIÓN:
    // Si estás a <= 3.4m y en su carril o carril vecino, se lanza magnéticamente y lo atrapa!
    // Si estás a 2 carriles de distancia, te acerca 1 carril hacia él y sigue corriendo sin tropezar!
    if (this.gapMeters <= 3.4) {
      if (Math.abs(this.laneIndex - this.thiefLane) <= 1) {
        this.triggerTackleNow();
        return;
      } else {
        this.laneIndex += Math.sign(this.thiefLane - this.laneIndex);
      }
    }

    // Sprint fluido
    if (this.stumbleTimer <= 0 && this.exhaustedTimer <= 0) {
      this.stamina -= 8.0;
      if (this.stamina <= 0) {
        this.stamina = 0;
        this.exhaustedTimer = 0.9;
        window.audio.sfxBeatMiss();
        this.popups.push({
          x: this.sergioX,
          y: this.sergioY - 48,
          text: '¡TOMA AIRE UN SEGUNDO!',
          color: '#ffd43b',
          life: 0.8
        });
      } else {
        this.sergioSpeed = Math.min(8.8, this.sergioSpeed + 0.62);
      }
    }
  }

  update(dt, input) {
    this.timer += dt;
    this.animFrame += dt * 12;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);

    if (this.phase === 'intro') {
      this.introTimer -= dt;
      if (this.introTimer <= 0) {
        this.phase = 'chase';
        window.audio.sfxAlert();
      }
      return;
    }

    if (this.phase === 'tackle') {
      this.tackleTimer -= dt;
      this.sergioX += 95 * dt;
      if (this.tackleTimer <= 0) {
        this.game.completeStage(2, {
          bonusText: '¡Tacleaste al choro a 2880 Joules y salvaste tu Pollo a la Brasa calientito!'
        });
      }
      return;
    }

    const targetY = this.lanes[this.laneIndex];
    this.sergioY += (targetY - this.sergioY) * Math.min(1, dt * 16);

    if (this.exhaustedTimer > 0) {
      this.exhaustedTimer -= dt;
      this.stamina = Math.min(100, this.stamina + 45 * dt);
      this.sergioSpeed = 5.4;
    } else {
      this.stamina = Math.min(100, this.stamina + 24 * dt);
      if (this.stumbleTimer > 0) {
        this.stumbleTimer -= dt;
        this.sergioSpeed = 4.6;
      } else {
        const base = input.right ? 6.85 : 6.45;
        this.sergioSpeed += (base - this.sergioSpeed) * dt * 2.4;
      }
    }

    this.thiefSprintTimer -= dt;
    if (this.thiefSprintTimer <= 0) {
      this.thiefSprintTimer = 6.2 + Math.random() * 2.5;
      this.thiefSprinting = 1.1;
    }
    this.thiefSpeed = this.thiefSprinting > 0 ? 6.55 : 5.55;
    if (this.thiefSprinting > 0) this.thiefSprinting -= dt;

    this.traveledMeters += this.sergioSpeed * dt * 1.25;
    this.gapMeters -= (this.sergioSpeed - this.thiefSpeed) * dt * 1.35;
    this.gapMeters = Math.max(1.2, this.gapMeters);
    this.scrollX += this.sergioSpeed * 40 * dt;
    this.timeLeft -= dt;

    // Cuando ya estás muy cerca (< 3.5m), el choro cambia menos de carril para no marear!
    this.thiefLaneTimer -= dt;
    if (this.thiefLaneTimer <= 0) {
      this.thiefLaneTimer = this.gapMeters <= 3.8 ? 1.8 : (1.15 + Math.random() * 0.9);
      this.thiefLane = Math.floor(Math.random() * 3);
    }

    const thiefScreenX = Math.min(585, this.sergioX + 38 + this.gapMeters * 26);
    this.thiefThrowTimer -= dt;
    if (this.thiefThrowTimer <= 0 && thiefScreenX > 280) {
      this.thiefThrowTimer = 2.3 + Math.random() * 1.1;
      const thrownKinds = ['platano', 'silla', 'caja'];
      const kind = thrownKinds[Math.floor(Math.random() * thrownKinds.length)];
      this.obstacles.push({
        kind,
        x: thiefScreenX - 18,
        lane: this.thiefLane,
        y: this.lanes[this.thiefLane],
        extraSpeed: 22
      });
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.85 + Math.random() * 0.45;
      const lane = Math.floor(Math.random() * 3);
      if (Math.random() < 0.42) {
        this.items.push({ x: this.W + 30, lane, y: this.lanes[lane] });
      } else {
        const kinds = ['perro', 'silla', 'mototaxi'];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        this.obstacles.push({
          kind,
          x: this.W + 40,
          lane,
          y: this.lanes[lane],
          extraSpeed: kind === 'mototaxi' ? 85 : (kind === 'perro' ? 42 : 0)
        });
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= this.sergioSpeed * 40 * dt;
      if (Math.abs(it.x - this.sergioX) < 28 && Math.abs(it.y - this.sergioY) < 22) {
        window.audio.sfxPickup();
        this.stamina = 100;
        this.exhaustedTimer = 0;
        this.sergioSpeed = 9.0;
        this.gapMeters = Math.max(1.2, this.gapMeters - 1.25);
        this.popups.push({ x: this.sergioX, y: this.sergioY - 45, text: '¡AJÍ TURBO!', color: '#ffd43b', life: 0.7 });
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -40) this.items.splice(i, 1);
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.x -= (this.sergioSpeed * 40 + (ob.extraSpeed || 0)) * dt;

      const hitW = ob.kind === 'mototaxi' ? 28 : 20;
      if (this.stumbleTimer <= 0 && Math.abs(ob.x - this.sergioX) < hitW && Math.abs(ob.y - this.sergioY) < 16) {
        window.audio.sfxBump();
        this.shake = 6;
        this.stumbleTimer = 0.55;
        this.gapMeters += 1.35;
        this.popups.push({ x: this.sergioX, y: this.sergioY - 45, text: '¡CUIDADO!', color: '#ff4d6d', life: 0.7 });
        this.obstacles.splice(i, 1);
        continue;
      }
      if (ob.x < -60) this.obstacles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 26 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.gapMeters > 25 || this.timeLeft <= 0) {
      this.game.triggerGameOver(
        '¡SE ENFRIÓ EL POLLO A LA BRASA!',
        'Esquiva cambiando de carril, agarra AJÍ amarillo y pulsa ACCIÓN al acercarte.'
      );
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    PixelArt.rect(ctx, 0, 0, this.W, 185, '#e8cfa8');

    for (let i = 0; i < 4; i++) {
      let bx = ((i * 260) - (this.scrollX * 0.65) % 1040);
      if (bx < -260) bx += 1040;

      if (i === 0) {
        PixelArt.rect(ctx, bx, 64, 210, 122, '#f2dfc4');
        PixelArt.rect(ctx, bx + 18, 68, 174, 30, '#ffd166');
        PixelArt.rect(ctx, bx + 20, 70, 170, 26, '#fff1c9');
        PixelArt.text(ctx, 'POLLERÍA "EL GORDITO"', bx + 105, 79, 7, '#5c2409', 'center', null);
        PixelArt.rect(ctx, bx + 42, 108, 92, 76, '#7a828c');
        PixelArt.rect(ctx, bx + 50, 116, 76, 38, '#3a2a1d');
        for (let c = 0; c < 3; c++) {
          PixelArt.rect(ctx, bx + 58 + c * 22, 124, 14, 10, '#e07a22');
          PixelArt.rect(ctx, bx + 58 + c * 22, 138, 14, 10, '#e07a22');
        }
      } else {
        PixelArt.rect(ctx, bx, 72, 200, 114, '#b86443');
        PixelArt.rect(ctx, bx + 20, 96, 52, 42, '#3d5a80');
        PixelArt.drawMototaxi(ctx, bx + 145, 166);
      }
    }

    PixelArt.rect(ctx, 0, 184, this.W, 20, '#b5b8c2');
    PixelArt.rect(ctx, 0, 204, this.W, 134, '#434652');
    PixelArt.rect(ctx, 0, 338, this.W, 22, '#262830');

    for (let i = 0; i < 10; i++) {
      const lx = (i * 80) - (this.scrollX % 80);
      PixelArt.rect(ctx, lx, 240, 40, 3, '#a5aab8');
      PixelArt.rect(ctx, lx + 18, 286, 40, 3, '#a5aab8');
    }

    this.items.forEach((it) => {
      PixelArt.rect(ctx, it.x - 8, it.y - 10, 16, 18, '#ffd43b');
      PixelArt.rect(ctx, it.x - 5, it.y - 7, 10, 12, '#ff5400');
      PixelArt.text(ctx, 'AJÍ', it.x, it.y - 20, 6, '#ffd43b', 'center');
    });

    this.obstacles.forEach((ob) => {
      if (ob.kind === 'silla') {
        PixelArt.rect(ctx, ob.x - 10, ob.y - 16, 20, 22, '#f1f5f9');
        PixelArt.rect(ctx, ob.x - 7, ob.y - 13, 14, 8, '#94a3b8');
      } else if (ob.kind === 'perro') {
        PixelArt.rect(ctx, ob.x - 12, ob.y - 6, 22, 12, '#a47148');
        PixelArt.rect(ctx, ob.x - 16, ob.y - 12, 10, 9, '#8b5e34');
      } else if (ob.kind === 'platano') {
        PixelArt.rect(ctx, ob.x - 9, ob.y - 4, 18, 8, '#ffd60a');
        PixelArt.rect(ctx, ob.x - 3, ob.y - 9, 6, 6, '#ffc300');
      } else if (ob.kind === 'mototaxi') {
        PixelArt.drawMototaxi(ctx, ob.x, ob.y, true);
      } else {
        PixelArt.rect(ctx, ob.x - 12, ob.y - 12, 24, 20, '#9c6644');
        PixelArt.rect(ctx, ob.x - 9, ob.y - 9, 18, 14, '#7f5539');
      }
    });

    const thiefScreenX = Math.min(585, this.sergioX + 38 + this.gapMeters * 26);
    const thiefY = this.phase === 'tackle' ? this.sergioY : this.lanes[this.thiefLane];

    if (this.phase === 'tackle' && this.tackleTimer < 0.8) {
      PixelArt.rect(ctx, thiefScreenX - 10, thiefY + 12, 34, 12, '#282a30');
      PixelArt.rect(ctx, this.sergioX + 26, this.sergioY - 22, 18, 22, '#c78d4e');
      PixelArt.text(ctx, '¡POLLO RECUPERADO!', this.sergioX + 35, this.sergioY - 38, 8, '#38e54d', 'center');
    } else {
      PixelArt.drawThief(ctx, thiefScreenX, thiefY, this.animFrame, this.thiefSprinting > 0);
    }

    const sergioPose = this.phase === 'tackle' ? 'tackle' : (this.phase === 'intro' ? 'idle' : 'run');
    PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 2, sergioPose, this.animFrame);

    if (this.phase === 'intro') {
      PixelArt.panel(ctx, 140, 104, 360, 50, '#2b0d16', '#ffd43b');
      PixelArt.text(ctx, `¡CORRE EN ${this.introTimer.toFixed(1)}s!`, 320, 124, 10, '#ffd43b', 'center');
    }

    // BOTÓN GIGANTE Y CLARO DE TACLEADA CUANDO ESTÁS A TIRO!
    if (this.phase === 'chase' && this.gapMeters <= 3.6) {
      const flash = Math.floor(this.timer * 10) % 2 === 0;
      PixelArt.panel(ctx, 458, 124, 172, 54, flash ? '#1b5e20' : '#103814', '#38e54d');
      PixelArt.text(ctx, '🎯 ¡TACLEAR!', 544, 136, 9, '#ffffff', 'center');
      PixelArt.text(ctx, 'TOCA / ESPACIO', 544, 156, 6, '#ffd43b', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    // ---------------- HUD GRÁFICO PIXEL-ART INMERSIVO ----------------
    PixelArt.drawPolloStatusWidgets(
      ctx,
      Math.max(0, this.timeLeft / this.maxTime),
      this.stamina / 100,
      this.exhaustedTimer > 0,
      this.gapMeters,
      this.timer
    );

    const ecJoules = Math.round(0.5 * this.mass * this.sergioSpeed * this.sergioSpeed);
    PixelArt.text(ctx, `v=${this.sergioSpeed.toFixed(1)}m/s | Ec=${ecJoules}J`, 320, 344, 7, '#ffd43b', 'center');

    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 3: MAKIS Y CHICHA MORADA (¡CHORRO DIRECTO DE LA BOCA + PANZA RAYOS-X + SERENAZGO!)
// ------------------------------------------------------------
class MakisStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.mmVomited = 0;
    this.targetMm = 500;
    this.timeLeft = 52;
    this.nausea = 0.25; // Si llega a 1.0 por fallar mucho ritmo, te desmayas de indigestión!

    this.mode = 'rhythm';
    this.beatPos = 0;
    this.beatDir = 1;
    this.beatSpeed = 1.75; // Más rápido y retador!
    this.rhythmHits = 0;
    this.hitsNeeded = 4;
    this.comboMult = 1.0;

    this.mashTimer = 0;
    this.vomitingAnim = 0;
    this.mouthCoords = { mouthX: 356, mouthY: 266 };
    this.splatParticles = [];

    // Mecánica extra de dificultad: ¡Pasa el Serenazgo mirando!
    this.inspectorTimer = 7.0;
    this.inspectorState = 'none'; // 'warn' -> 'passing'
    this.inspectorX = 660;

    this.bgCars = [
      { x: 580, type: 'van', speed: 80 },
      { x: 250, type: 'delivery', speed: 120 }
    ];
    this.timer = 0;
    this.popups = [];
    this.shake = 0;
  }

  onAction() {
    // ¡TRAMPA DE DIFICULTAD!: Si el Serenazgo está pasando justo frente a ti y vomitas, te multa y pierdes mm!
    if (this.inspectorState === 'passing') {
      window.audio.sfxLose();
      this.shake = 9;
      this.mmVomited = Math.max(0, this.mmVomited - 65);
      this.nausea = Math.min(1, this.nausea + 0.22);
      this.popups.push({
        x: 350,
        y: 145,
        text: '¡EL SERENAZGO TE VIO! -65 mm (¡AGUANTA!)',
        color: '#ff3b5c',
        life: 1.2
      });
      return;
    }

    if (this.mode === 'rhythm') {
      // Zona verde más exigente (0.40 .. 0.60)
      const dist = Math.abs(this.beatPos - 0.5);
      if (dist <= 0.11) {
        const perfect = dist <= 0.045;
        this.rhythmHits++;
        this.nausea = Math.max(0, this.nausea - 0.08);
        this.comboMult = Math.min(2.2, this.comboMult + (perfect ? 0.25 : 0.12));
        const gain = perfect ? 18 : 11;
        this.mmVomited = Math.min(this.targetMm, this.mmVomited + gain);
        this.vomitingAnim = 0.34;
        this.spawnMouthStream(14);
        window.audio.sfxBeatGood();

        this.popups.push({
          x: 345,
          y: 162,
          text: perfect ? `¡RITMO PERFECTO! +${gain}mm` : `¡EN RITMO! +${gain}mm`,
          color: perfect ? '#38e54d' : '#6be2ff',
          life: 0.7
        });

        if (this.rhythmHits >= this.hitsNeeded) {
          this.mode = 'mash';
          this.mashTimer = 4.4;
          this.rhythmHits = 0;
          window.audio.sfxAlert();
          this.popups.push({
            x: 315,
            y: 122,
            text: '¡¡RÁFAGA DESDE LA BOCA: CLICK RÁPIDO!!',
            color: '#ffd43b',
            life: 1.1
          });
        }
      } else {
        // Fallo de ritmo penaliza!
        window.audio.sfxBeatMiss();
        this.comboMult = 1.0;
        this.rhythmHits = Math.max(0, this.rhythmHits - 1);
        this.mmVomited = Math.max(0, this.mmVomited - 16);
        this.nausea = Math.min(1.0, this.nausea + 0.18);
        this.shake = 6;
        this.popups.push({
          x: 330,
          y: 170,
          text: '¡ATRAGANTADO! -16mm',
          color: '#ff4d6d',
          life: 0.75
        });
      }
    } else if (this.mode === 'mash') {
      const gain = Math.round(6.8 * this.comboMult);
      this.mmVomited = Math.min(this.targetMm, this.mmVomited + gain);
      this.nausea = Math.max(0, this.nausea - 0.03);
      this.vomitingAnim = 0.26;
      this.shake = 4;
      this.spawnMouthStream(16);
      window.audio.sfxSplat();
    }
  }

  // Nace EXACTAMENTE en las coordenadas de la boca abierta de Sergio!
  spawnMouthStream(count) {
    const { mouthX, mouthY } = this.mouthCoords;
    for (let i = 0; i < count; i++) {
      const isMaki = Math.random() < 0.24;
      this.splatParticles.push({
        x: mouthX,
        y: mouthY + (Math.random() - 0.5) * 4,
        vx: 115 + Math.random() * 135,
        vy: -42 + Math.random() * 75,
        isMaki,
        color: isMaki ? '#ffffff' : (Math.random() < 0.5 ? '#7b1fa2' : '#ab47bc'),
        size: isMaki ? 6 : 6,
        life: 0.55 + Math.random() * 0.2
      });
    }
  }

  update(dt) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);
    if (this.vomitingAnim > 0) this.vomitingAnim -= dt;
    this.timeLeft -= dt;

    // La chicha en el poste se va escurriendo poco a poco (¡exige velocidad real de clicks!)
    if (this.mmVomited > 0 && this.mmVomited < this.targetMm) {
      this.mmVomited = Math.max(0, this.mmVomited - 10.5 * dt);
    }

    // Subida gradual de presión estomacal
    this.nausea = Math.min(1.0, this.nausea + 0.018 * dt);
    if (this.nausea >= 1.0) {
      this.game.triggerGameOver(
        '¡COLAPSO ESTOMACAL POR FALLAR EL RITMO!',
        'No hagas click fuera de la zona verde ni cuando pase el Serenazgo. Acierta con ritmo para liberar la ráfaga.'
      );
      return;
    }

    // Patrullaje del Serenazgo por la esquina del semáforo
    this.inspectorTimer -= dt;
    if (this.inspectorState === 'none' && this.inspectorTimer <= 0) {
      this.inspectorState = 'warn';
      this.inspectorTimer = 1.45;
      window.audio.sfxSelect();
    } else if (this.inspectorState === 'warn' && this.inspectorTimer <= 0) {
      this.inspectorState = 'passing';
      this.inspectorX = 520;
      window.audio.sfxAlert();
    } else if (this.inspectorState === 'passing') {
      this.inspectorX -= 135 * dt;
      if (this.inspectorX < 235) {
        this.inspectorState = 'none';
        this.inspectorTimer = 6.8 + Math.random() * 3.0;
      }
    }

    if (this.mode === 'rhythm') {
      this.beatPos += this.beatDir * this.beatSpeed * dt;
      if (this.beatPos >= 1) {
        this.beatPos = 1;
        this.beatDir = -1;
      } else if (this.beatPos <= 0) {
        this.beatPos = 0;
        this.beatDir = 1;
      }
    } else if (this.mode === 'mash') {
      // Si pasa el serenazgo, pausamos el descuento de ráfaga un instante para ser justos!
      if (this.inspectorState !== 'passing') {
        this.mashTimer -= dt;
      }
      if (this.mashTimer <= 0) {
        this.mode = 'rhythm';
        this.beatSpeed = Math.min(2.45, this.beatSpeed + 0.16);
      }
    }

    this.bgCars.forEach((c) => {
      c.x -= c.speed * dt;
      if (c.x < -120) c.x = this.W + 90;
    });

    for (let i = this.splatParticles.length - 1; i >= 0; i--) {
      const p = this.splatParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 290 * dt;
      p.life -= dt;
      // Impacta contra el poste amarillo en x = 412
      if (p.x >= 412 && p.vx > 0) {
        p.x = 412 + Math.random() * 16;
        p.vx = 0;
        p.vy = 42;
      }
      if (p.life <= 0) this.splatParticles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 28 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.mmVomited >= this.targetMm) {
      this.game.completeStage(3, {
        bonusText: '¡Vaciaste las 5 barras de makis y 4L de chicha morada hasta los 500 mm sin que te multe el Serenazgo!'
      });
      return;
    }

    if (this.timeLeft <= 0) {
      this.game.triggerGameOver(
        '¡SE ACABÓ EL TIEMPO Y LA CHICHA SE ESCURRIÓ DEL POSTE!',
        'Acierta los 4 golpes de ritmo seguidos para ganar multiplicador x2 y revienta el botón en RÁFAGA.'
      );
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    PixelArt.rect(ctx, 0, 0, this.W, 175, '#1e1b33');
    PixelArt.rect(ctx, 0, 120, this.W, 60, '#2c254a');

    PixelArt.rect(ctx, 0, 175, this.W, 85, '#3b3e4a');
    for (let z = 0; z < 5; z++) {
      PixelArt.rect(ctx, 60 + z * 28, 192 + z * 12, 85, 6, '#cfcfd6');
    }

    this.bgCars.forEach((c) => {
      if (c.type === 'van') {
        PixelArt.rect(ctx, c.x, 158, 92, 34, '#564787');
        PixelArt.rect(ctx, c.x + 12, 163, 55, 14, '#9ad1d4');
        PixelArt.rect(ctx, c.x + 12, 188, 16, 14, '#16161a');
        PixelArt.rect(ctx, c.x + 64, 188, 16, 14, '#16161a');
      } else {
        PixelArt.rect(ctx, c.x, 178, 36, 14, '#222');
        PixelArt.rect(ctx, c.x + 12, 162, 12, 16, '#8ac926');
        PixelArt.rect(ctx, c.x + 24, 160, 14, 14, '#38b000');
      }
    });

    // Vereda
    PixelArt.rect(ctx, 110, 250, 530, 110, '#8d909b');
    PixelArt.rect(ctx, 110, 250, 530, 8, '#b4b7c2');
    PixelArt.rect(ctx, 110, 336, 530, 24, '#595c66');

    // Postes secundarios y Semáforo
    PixelArt.rect(ctx, 205, 72, 14, 195, '#e08e26');
    PixelArt.rect(ctx, 198, 252, 28, 20, '#25262b');
    PixelArt.rect(ctx, 248, 72, 22, 205, '#3b6e52');
    PixelArt.rect(ctx, 250, 142, 18, 24, '#e9ecef');

    PixelArt.rect(ctx, 492, 128, 6, 142, '#495057');
    PixelArt.rect(ctx, 481, 92, 28, 54, '#212529');
    const lightIdx = Math.floor(this.timer) % 3;
    PixelArt.rect(ctx, 489, 98, 12, 12, lightIdx === 0 ? '#ff3b5c' : '#4a1520');
    PixelArt.rect(ctx, 489, 113, 12, 12, lightIdx === 1 ? '#ffd43b' : '#4a3f12');
    PixelArt.rect(ctx, 489, 128, 12, 12, lightIdx === 2 ? '#38e54d' : '#123d1b');

    // EL POSTE AMARILLO PRINCIPAL
    PixelArt.rect(ctx, 412, 58, 28, 280, '#ffd60a');
    PixelArt.rect(ctx, 434, 58, 6, 280, '#e0b600');
    PixelArt.rect(ctx, 414, 138, 20, 28, '#f8f9fa');

    // Mancha morada + charco medido en mm
    const ratio = Math.min(1, this.mmVomited / this.targetMm);
    const puddleW = 28 + ratio * 130;
    const postStainH = ratio * 130;
    if (this.mmVomited > 0) {
      PixelArt.rect(ctx, 424 - puddleW * 0.5, 322, puddleW, 16, '#6a1b9a');
      PixelArt.rect(ctx, 424 - puddleW * 0.35, 326, puddleW * 0.7, 8, '#9c27b0');
      PixelArt.rect(ctx, 412, 336 - postStainH, 28, postStainH, '#7b1fa2');
      PixelArt.rect(ctx, 418, 336 - postStainH + 6, 12, Math.max(0, postStainH - 6), '#ab47bc');
    }

    // Regla física de Milimetraje pegada al poste
    PixelArt.rect(ctx, 448, 206, 4, 130, '#ffffff');
    PixelArt.rect(ctx, 444, 206, 12, 3, '#38e54d');
    PixelArt.text(ctx, '500mm', 460, 203, 6, '#38e54d');
    const curMarkerY = 336 - postStainH;
    PixelArt.rect(ctx, 443, curMarkerY, 14, 3, '#e066ff');
    PixelArt.text(ctx, `${Math.floor(this.mmVomited)}mm`, 460, curMarkerY - 4, 7, '#ffb3ff');

    // DIBUJAR A SERGIO ENCORVADO Y OBTENER SU BOCA EXACTA
    const isVomitingNow = this.vomitingAnim > 0;
    this.mouthCoords = PixelArt.drawSergioAtPost(
      ctx,
      316,
      284,
      3,
      isVomitingNow,
      this.inspectorState === 'passing' ? 1 : 0.4
    );

    // ¡CHORRO CONTINUO PIXEL-ART SALIENDO DIRECTAMENTE DE SU BOCA ABIERTA HACIA EL POSTE!
    if (isVomitingNow) {
      const { mouthX, mouthY } = this.mouthCoords;
      for (let seg = 0; seg < 12; seg++) {
        const t = seg / 11;
        const sx = mouthX + t * (416 - mouthX);
        const sy = mouthY + t * 18 + (t * t) * 26 + Math.sin(this.timer * 45 + seg) * 2;
        const thickness = 7 + t * 6;
        PixelArt.rect(ctx, sx, sy, 8, thickness, seg % 2 === 0 ? '#7b1fa2' : '#9c27b0');
        PixelArt.rect(ctx, sx + 1, sy + 2, 5, 3, '#ce93d8');
      }
    }

    // Partículas y rodajas de maki saliendo de la boca
    this.splatParticles.forEach((p) => {
      if (p.isMaki) {
        PixelArt.rect(ctx, p.x - 1, p.y - 1, 7, 7, '#11161a'); // nori
        PixelArt.rect(ctx, p.x, p.y, 5, 5, '#ffffff');         // arroz
        PixelArt.rect(ctx, p.x + 1, p.y + 1, 3, 3, '#ff7b00'); // salmón
      } else {
        PixelArt.rect(ctx, p.x, p.y, p.size, p.size, p.color);
      }
    });

    // Dibujar al Serenazgo si viene pasando!
    if (this.inspectorState === 'passing') {
      PixelArt.drawInspector(ctx, this.inspectorX, 294, this.timer * 8);
    }

    // Aviso de Serenazgo
    if (this.inspectorState === 'warn') {
      PixelArt.panel(ctx, 165, 138, 250, 32, '#3b1c00', '#ffd43b');
      PixelArt.text(ctx, '¡OJO: VIENE EL SERENAZGO!', 290, 150, 7, '#ffd43b', 'center');
    } else if (this.inspectorState === 'passing') {
      PixelArt.panel(ctx, 150, 136, 280, 36, '#420816', '#ff3b5c');
      PixelArt.text(ctx, '¡¡AGUANTA, NO VOMITES AHORA!!', 290, 150, 8, '#ffffff', 'center');
    }

    // Barra de Ritmo / Ráfaga
    if (this.mode === 'rhythm') {
      PixelArt.panel(ctx, 142, 62, 256, 64, '#161129', '#6be2ff');
      PixelArt.text(ctx, `RITMO (${this.rhythmHits}/${this.hitsNeeded}) - x${this.comboMult.toFixed(1)}`, 270, 71, 8, '#6be2ff', 'center');
      PixelArt.rect(ctx, 160, 90, 220, 16, '#2b2347');
      // Zona verde más estrecha (mayor dificultad!)
      PixelArt.rect(ctx, 160 + 220 * 0.39, 88, 220 * 0.22, 20, '#2a7a3e');
      PixelArt.rect(ctx, 160 + 220 * 0.455, 88, 220 * 0.09, 20, '#38e54d');
      const cursorX = 160 + this.beatPos * 214;
      PixelArt.rect(ctx, cursorX, 85, 6, 26, '#ffffff');
      PixelArt.text(ctx, '¡TOCA JUSTO EN EL VERDE!', 270, 113, 6, '#ffd43b', 'center');
    } else {
      const flash = Math.floor(this.mashTimer * 12) % 2 === 0;
      PixelArt.panel(ctx, 135, 60, 268, 66, flash ? '#3d0c4f' : '#240930', '#ffd43b');
      PixelArt.text(ctx, '¡¡RÁFAGA SÚPER RÁPIDA!!', 269, 70, 9, '#ffd43b', 'center');
      PixelArt.text(ctx, '¡REVIENTA A CLICKS / TAPS!', 269, 88, 7, '#ffffff', 'center');
      PixelArt.text(ctx, `RÁFAGA: ${this.mashTimer.toFixed(1)}s (x${this.comboMult.toFixed(1)})`, 269, 106, 7, '#ff99ff', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    // ---------------- WIDGET PIXEL-ART PANZA RAYOS-X (IZQUIERDA) + RELOJ ----------------
    const fullRatio = Math.max(0, 1 - (this.mmVomited / this.targetMm));
    PixelArt.drawStomachWidget(ctx, 8, 8, fullRatio, this.nausea, this.timer);

    PixelArt.panel(ctx, 498, 8, 134, 44, '#141024', '#ffd43b');
    PixelArt.text(ctx, 'TIEMPO', 565, 15, 7, '#e0aaff', 'center');
    PixelArt.text(ctx, `${Math.ceil(this.timeLeft)}s`, 565, 30, 11, this.timeLeft < 12 ? '#ff3b5c' : '#ffd43b', 'center');

    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 7: CONSTRUCCIÓN EN VISTA 2.5D ARQUITECTÓNICA (TERRENO DE SUEGROS + PROFE GARDIN)
// ------------------------------------------------------------
class ConstruccionStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 95;
    this.sergioY = 282;
    this.carrying = 'bricks'; // Arranca ya con ladrillos en mano!
    this.progress = 0;        // 0..100% de la casa de ladrillos 2.5D ($40,500 USD)
    this.needNext = 'bricks';
    this.animFrame = 0;
    this.timer = 0;

    // Vigilancia de los Suegros desde la terraza 2.5D
    this.suegroState = 'calm'; // 'calm' -> 'warn' -> 'watch'
    this.stateTimer = 2.8;

    // Perro guardián caminando por el frente de la obra 2.5D
    this.dogX = 360;
    this.dogVx = -68;
    this.dogBarkTimer = 0;

    // Easter Egg a la derecha detrás de los arbustos tropicales
    this.easterEggFound = false;
    this.easterEggPopupTimer = 0;
    this.chichaSplashOnProfe = false;

    this.mouseTargetX = null;
    this.popups = [];
  }

  isSergioHidden() {
    // Oculto detrás del camión de materiales (izquierda x <= 125) o dentro del arbusto/sendero secreto (derecha x >= 445)
    return this.sergioX <= 125 || this.sergioX >= 445;
  }

  onAction(cx, cy) {
    // Si está junto al Profe Gardin en el rincón derecho -> mancharle los zapatos!
    if (this.easterEggFound && !this.chichaSplashOnProfe && this.sergioX > 505) {
      this.chichaSplashOnProfe = true;
      window.audio.sfxSplat();
      this.popups.push({ x: 540, y: 145, text: '¡CHICHA A LOS ZAPATOS DEL PROFE!', color: '#e066ff', life: 1.5 });
      return;
    }

    // Si está frente a la obra central 2.5D (x entre 220 y 405) -> construir hilada de ladrillos!
    if (this.sergioX >= 215 && this.sergioX <= 410) {
      if (this.carrying === 'none') {
        this.popups.push({
          x: this.sergioX,
          y: 215,
          text: '¡TRAE MATERIAL DEL CAMIÓN A LA IZQ!',
          color: '#ffd43b',
          life: 0.85
        });
      } else {
        this.progress = Math.min(100, this.progress + 12.5);
        window.audio.sfxBrick();
        this.popups.push({
          x: 315,
          y: 175,
          text: `+LADRILLOS (${Math.floor(this.progress)}%)`,
          color: '#38e54d',
          life: 0.65
        });
        // Cada 25% se gasta la tanda y debes ir al camión izquierdo a recargar (y esconderte!)
        if (Math.floor(this.progress) % 25 < 12 && this.progress < 100 && Math.random() < 0.55) {
          this.carrying = 'none';
          this.needNext = this.needNext === 'bricks' ? 'cement' : 'bricks';
        }
      }
      return;
    }

    if (typeof cx === 'number' && typeof cy === 'number' && cy > 70) {
      this.mouseTargetX = cx;
    }
  }

  update(dt, input) {
    this.timer += dt;
    if (this.easterEggPopupTimer > 0) this.easterEggPopupTimer -= dt;
    if (this.dogBarkTimer > 0) this.dogBarkTimer -= dt;

    const speed = this.carrying === 'none' ? 168 : 142;
    let vx = 0;
    if (input.left) vx -= 1;
    if (input.right) vx += 1;

    if (vx !== 0) {
      this.mouseTargetX = null;
      this.sergioX += vx * speed * dt;
      this.animFrame += dt * 11;
    } else if (this.mouseTargetX !== null) {
      const dx = this.mouseTargetX - this.sergioX;
      if (Math.abs(dx) > 6) {
        this.sergioX += Math.sign(dx) * speed * dt;
        this.animFrame += dt * 11;
      } else {
        this.mouseTargetX = null;
      }
    }

    this.sergioX = Math.max(42, Math.min(this.W - 36, this.sergioX));

    // Recarga automática al llegar al camión de obra a la izquierda!
    if (this.carrying === 'none' && this.sergioX <= 122) {
      this.carrying = this.needNext;
      window.audio.sfxPickup();
      this.popups.push({
        x: 92,
        y: 222,
        text: this.carrying === 'bricks' ? '¡LADRILLOS CARGADOS!' : '¡MEZCLA CARGADA!',
        color: '#ffd43b',
        life: 0.8
      });
    }

    // Construcción fluida manteniendo presionado ACCIÓN frente a la casa
    if (input.actionHeld && this.carrying !== 'none' && this.sergioX >= 215 && this.sergioX <= 410) {
      const prevStep = Math.floor(this.progress / 10);
      this.progress = Math.min(100, this.progress + 22 * dt);
      if (Math.floor(this.progress / 10) > prevStep) {
        window.audio.sfxBrick();
        if (Math.floor(this.progress / 10) % 3 === 0 && this.progress < 98) {
          this.carrying = 'none';
          this.needNext = this.needNext === 'bricks' ? 'cement' : 'bricks';
        }
      }
    }

    // Perro guardián patrullando la zona central
    this.dogX += this.dogVx * dt;
    if (this.dogX < 165) { this.dogX = 165; this.dogVx = Math.abs(this.dogVx); }
    if (this.dogX > 420) { this.dogX = 420; this.dogVx = -Math.abs(this.dogVx); }

    if (!this.isSergioHidden() && this.dogBarkTimer <= 0 && Math.abs(this.sergioX - this.dogX) < 28) {
      this.dogBarkTimer = 2.5;
      if (this.suegroState === 'calm') {
        this.suegroState = 'warn';
        this.stateTimer = 0.85;
      }
      window.audio.sfxAlert();
      this.popups.push({ x: this.dogX, y: 245, text: '¡GUAU! ¡VIENEN LOS SUEGROS!', color: '#ff3b5c', life: 0.9 });
    }

    // Descubrir el Easter Egg del Profe Gardin caminando más allá del arbusto derecho!
    if (!this.easterEggFound && this.sergioX >= 515) {
      this.easterEggFound = true;
      this.game.easterEggUnlocked = true;
      this.easterEggPopupTimer = 4.0;
      window.audio.sfxHeartbreak();
    }

    // Vigilancia de los Suegros desde el balcón/jardín
    this.stateTimer -= dt;
    if (this.suegroState === 'calm' && this.stateTimer <= 0) {
      this.suegroState = 'warn';
      this.stateTimer = 1.35;
      window.audio.sfxSelect();
    } else if (this.suegroState === 'warn' && this.stateTimer <= 0) {
      this.suegroState = 'watch';
      this.stateTimer = 2.1;
      window.audio.sfxAlert();
    } else if (this.suegroState === 'watch') {
      if (!this.isSergioHidden()) {
        const invested = Math.round((this.progress / 100) * 40500);
        this.game.triggerGameOver(
          '¡LOS SUEGROS TE VIERON CONSTRUYENDO!',
          `Se quedaron con tus $${invested.toLocaleString()} USD. Escóndete en el CAMIÓN (izq) o ARBUSTO (der) cuando salga [?].`
        );
        return;
      }
      if (this.stateTimer <= 0) {
        this.suegroState = 'calm';
        this.stateTimer = 2.5 + Math.random() * 1.2;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.progress >= 100) {
      this.game.completeStage(7, {
        easterEggEnding: this.easterEggFound,
        bonusText: '¡Levantaste el primer piso en vista 2.5D sin que los suegros te quitaran tu inversión!'
      });
    }
  }

  render(ctx) {
    // Cielo amazónico soleado + colinas verdes en perspectiva 2.5D
    PixelArt.rect(ctx, 0, 50, this.W, 145, '#8ecae6');
    PixelArt.rect(ctx, 0, 145, this.W, 65, '#74c69d');
    PixelArt.drawPalm(ctx, 465, 168);
    PixelArt.drawPalm(ctx, 610, 174);

    // ---------------- FONDO IZQUIERDO 2.5D: CASA Y JARDÍN DE LOS SUEGROS ----------------
    PixelArt.rect(ctx, 14, 92, 130, 86, '#ede0d4');
    // Techo a dos aguas en 2.5D
    PixelArt.rect(ctx, 8, 76, 142, 18, '#9c6644');
    PixelArt.rect(ctx, 18, 66, 122, 12, '#b08968');
    PixelArt.rect(ctx, 36, 126, 26, 52, '#6c584c'); // puerta
    PixelArt.rect(ctx, 82, 116, 38, 28, '#a8dadc'); // ventana

    // Terraza elevada de los Suegros mirando hacia la obra!
    PixelArt.rect(ctx, 144, 152, 96, 32, '#52b788');
    PixelArt.drawSuegro(ctx, 168, 156, true, this.suegroState, 0.35);
    PixelArt.drawSuegro(ctx, 212, 156, false, this.suegroState, 0.35);
    // Cerco blanco en perspectiva
    for (let fx = 12; fx < 245; fx += 16) {
      PixelArt.rect(ctx, fx, 170, 10, 18, '#f8f9fa');
    }

    // Haz de vigilancia rojo sobre todo el terreno central cuando los suegros miran [!]
    if (this.suegroState === 'watch') {
      PixelArt.rect(ctx, 130, 184, 315, 126, 'rgba(255, 45, 75, 0.24)');
    } else if (this.suegroState === 'warn') {
      PixelArt.rect(ctx, 130, 184, 315, 126, 'rgba(255, 212, 59, 0.16)');
    }

    // ---------------- SUELO 2.5D EN PERSPECTIVA ----------------
    PixelArt.rect(ctx, 0, 184, this.W, 118, '#d4a373'); // lote de tierra 200 m²
    PixelArt.rect(ctx, 0, 298, this.W, 62, '#495057');  // pista frontal
    PixelArt.rect(ctx, 0, 296, this.W, 5, '#adb5bd');   // sardinel

    // ---------------- CASA EN CONSTRUCCIÓN EN VISTA 2.5D (SUBE HILADA POR HILADA!) ----------------
    const hx = 228;
    const hy = 268; // base de la fachada
    const hw = 176;
    const maxWallH = 104;
    const curWallH = Math.round((this.progress / 100) * maxWallH);

    // Losa de cimentación gris con perspectiva lateral
    PixelArt.rect(ctx, hx - 8, hy, hw + 24, 12, '#6c757d');
    PixelArt.rect(ctx, hx - 4, hy - 4, hw + 16, 6, '#adb5bd');

    // Columnas de concreto con fierros asomando arriba (clásico de construcción peruana!)
    [hx, hx + 84, hx + hw - 10].forEach((cx) => {
      PixelArt.rect(ctx, cx, hy - maxWallH, 10, maxWallH, '#8d99ae');
      PixelArt.rect(ctx, cx + 2, hy - maxWallH - 14, 2, 14, '#343a40'); // mechas de fierro!
      PixelArt.rect(ctx, cx + 6, hy - maxWallH - 12, 2, 12, '#343a40');
    });

    // Pared de ladrillos rojos 2.5D subiendo fila por fila + pared lateral sombreada
    if (curWallH > 0) {
      // Pared frontal de ladrillo King Kong
      PixelArt.rect(ctx, hx + 10, hy - curWallH, hw - 20, curWallH, '#bc4728');
      // Pared lateral derecha en perspectiva 3D
      PixelArt.rect(ctx, hx + hw, hy - curWallH - 6, 18, curWallH + 4, '#8c2f19');
      // Líneas de mezcla de cemento entre ladrillos
      for (let by = hy - 8; by > hy - curWallH; by -= 10) {
        PixelArt.rect(ctx, hx + 10, by, hw - 20, 2, '#d9d9d9');
      }
      // Hueco de puerta y ventanas conforme sube el muro!
      if (curWallH > 28) {
        const doorH = Math.min(58, curWallH - 6);
        PixelArt.rect(ctx, hx + 32, hy - doorH, 34, doorH, '#3d2c2e');
      }
      if (curWallH > 52) {
        const winH = Math.min(34, curWallH - 46);
        PixelArt.rect(ctx, hx + 108, hy - 44 - winH, 44, winH, '#8ecae6');
      }
    }
    PixelArt.text(ctx, 'OBRA 90m² (TOCA P/ CONSTRUIR)', hx + hw / 2, hy + 15, 6, '#3d2612', 'center', null);

    // ---------------- ESCONDITE IZQUIERDO: CAMIÓN DE LADRILLOS Y CEMENTO ----------------
    PixelArt.rect(ctx, 18, 224, 106, 56, '#1d3557'); // tolva del camión
    PixelArt.rect(ctx, 96, 238, 32, 42, '#457b9d');  // cabina
    PixelArt.rect(ctx, 26, 208, 36, 18, '#bc4728');  // ladrillos arriba
    PixelArt.rect(ctx, 66, 210, 26, 16, '#adb5bd');  // bolsas cemento
    PixelArt.rect(ctx, 32, 274, 20, 20, '#111');
    PixelArt.rect(ctx, 96, 274, 20, 20, '#111');
    PixelArt.panel(ctx, 18, 184, 108, 20, '#143622', '#38e54d');
    PixelArt.text(ctx, 'ESCONDER + CARGAR', 72, 190, 5, '#baffc4', 'center');

    // ---------------- ESCONDITE DERECHO + EASTER EGG DEL PROFE GARDIN EN 2.5D ----------------
    PixelArt.drawEasterEggCouple(ctx, 565, 252, this.easterEggFound, this.timer);
    if (this.chichaSplashOnProfe) {
      PixelArt.rect(ctx, 562, 266, 26, 9, '#9c27b0');
    }
    // Arbusto grande 2.5D (sirve para esconderse en x >= 445 y oculta parcialmente a la pareja si no avanzas!)
    PixelArt.rect(ctx, 442, 226, 72, 62, '#1b4332');
    PixelArt.rect(ctx, 450, 214, 56, 18, '#2d6a4f');
    PixelArt.text(ctx, 'ESCONDERSE', 478, 252, 5, '#baffc4', 'center');
    if (!this.easterEggFound) {
      PixelArt.rect(ctx, 514, 222, 112, 66, '#2d6a4f');
      PixelArt.text(ctx, '¿ ♥ ?', 570, 245, 8, '#ff4d88', 'center');
    }

    // Perro guardián en el plano frontal
    PixelArt.drawGuardDog(ctx, this.dogX, 282, this.timer * 8, this.dogVx < 0, this.dogBarkTimer > 1.5);

    // Sergio en vista lateral 2.5D grande y nítida!
    const hidden = this.isSergioHidden();
    const pose = this.carrying !== 'none' ? this.carrying : (hidden ? 'blueprint' : 'walk');
    PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 2.2, pose, this.animFrame);
    if (hidden) {
      PixelArt.panel(ctx, this.sergioX - 28, this.sergioY - 50, 56, 16, '#143622', '#38e54d');
      PixelArt.text(ctx, 'OCULTO', this.sergioX, this.sergioY - 46, 6, '#baffc4', 'center');
    }

    if (this.easterEggPopupTimer > 0) {
      PixelArt.panel(ctx, 135, 76, 370, 44, '#2d081a', '#ff4d88');
      PixelArt.text(ctx, '¡EASTER EGG: PROFE GARDIN BESANDO A TU CASI NADA!', 320, 88, 6, '#ffd43b', 'center');
      PixelArt.text(ctx, '¡Toca ACCIÓN para mancharle los zapatos!', 320, 104, 6, '#ffffff', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 6, p.color, 'center'));

    // HUD Superior Gráfico
    const totalProg = this.progress / 100;
    const usdLeft = Math.round((1 - totalProg) * 40500);
    PixelArt.panel(ctx, 8, 4, 624, 44, '#141024', '#f5b942');
    PixelArt.text(ctx, `AVANCE CASA 2.5D: ${Math.floor(this.progress)}%`, 20, 18, 8, '#ffd43b');
    PixelArt.text(ctx, `DÓLARES: $${usdLeft.toLocaleString()}`, 255, 18, 8, '#38e54d');
    PixelArt.text(
      ctx,
      this.suegroState === 'watch' ? '¡¡SUEGROS MIRANDO!!' : (this.suegroState === 'warn' ? '¡[?] ESCONDERSE!' : 'VÍA LIBRE'),
      525,
      18,
      8,
      this.suegroState === 'watch' ? '#ff3b5c' : (this.suegroState === 'warn' ? '#ffd43b' : '#6be2ff'),
      'center'
    );
  }
}

// ------------------------------------------------------------
// ETAPA 4: PEGAR FIGURITAS DEL MUNDIAL EN CLASE + SUBIDO AL GRUPO DE FACEBOOK
// ------------------------------------------------------------
class FiguritasStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.stickers = [
      { code: 'PER 10', name: 'CUEVITA', color: '#d62828', placed: false },
      { code: 'ARG 10', name: 'MESSI', color: '#4cc9f0', placed: false },
      { code: 'BRA 09', name: 'RONALDO', color: '#ffd60a', placed: false },
      { code: 'FRA 07', name: 'MBAPPÉ', color: '#3a86ff', placed: false },
      { code: 'POR 07', name: 'BICHO', color: '#2b9348', placed: false },
      { code: 'FWC 00', name: 'COPA ORO', color: '#f59f00', placed: false },
      { code: 'PER 09', name: 'LAPADULA', color: '#e63946', placed: false },
      { code: 'CRO 10', name: 'MODRIC', color: '#ff595e', placed: false }
    ];
    this.currentIdx = 0;
    this.timeLeft = 48;
    this.strikes = 0;

    this.handPos = 0.1;
    this.handDir = 1;
    this.handSpeed = 1.45;
    this.hidingAlbum = false;
    this.toggleCoverTemp = 0;

    this.profState = 'write';
    this.profTimer = 2.8;

    this.sapoState = 'idle';
    this.sapoTimer = 4.2;
    this.flashAlpha = 0;

    this.fbCutsceneTimer = 0;
    this.timer = 0;
    this.popups = [];
    this.shake = 0;
  }

  onAction(cx, cy) {
    if (this.fbCutsceneTimer > 0) return;

    if (typeof cx === 'number' && typeof cy === 'number' && cx < 175 && cy > 255) {
      this.toggleCoverTemp = 0.9;
      return;
    }

    if (this.hidingAlbum) {
      this.popups.push({
        x: 350,
        y: 225,
        text: '¡DESTAPA EL CUADERNO PARA PEGAR!',
        color: '#ffd43b',
        life: 0.65
      });
      return;
    }

    if (this.profState === 'look') {
      this.registerStrike('¡EL PROFE TE VIO PEGANDO FIGURITAS!');
      return;
    }

    const err = Math.abs(this.handPos - 0.5);
    if (err <= 0.13) {
      const perfect = err <= 0.05;
      this.stickers[this.currentIdx].placed = true;
      this.currentIdx++;
      this.handSpeed = Math.min(2.35, this.handSpeed + 0.12);
      window.audio.sfxSticker();

      this.popups.push({
        x: 375,
        y: 215,
        text: perfect ? '¡CROMADA DERECHITA!' : '¡FIGURITA PEGADA!',
        color: perfect ? '#38e54d' : '#6be2ff',
        life: 0.8
      });

      if (this.currentIdx >= this.stickers.length) {
        this.fbCutsceneTimer = 4.2;
        this.flashAlpha = 1.0;
        window.audio.sfxCameraShutter();
      }
    } else {
      window.audio.sfxBeatMiss();
      this.shake = 5;
      this.profTimer = Math.min(this.profTimer, 0.55);
      this.popups.push({
        x: 375,
        y: 220,
        text: '¡SE PEGÓ CHUECA! ¡HICISTE BULLA!',
        color: '#ff4d6d',
        life: 0.8
      });
    }
  }

  registerStrike(msg) {
    this.strikes++;
    this.shake = 8;
    window.audio.sfxAlert();
    this.popups.push({ x: 320, y: 120, text: msg, color: '#ff3b5c', life: 1.2 });
    if (this.strikes >= 3) {
      this.game.triggerGameOver(
        '¡TE DECOMISARON EL ÁLBUM DEL MUNDIAL EN CLASE!',
        'Mantén presionado ABAJO / S (o el botón TAPAR ÁLBUM en pantalla) cada vez que el profe saque [?] o el compañero apunte su celular.'
      );
    }
  }

  update(dt, input) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
    if (this.toggleCoverTemp > 0) this.toggleCoverTemp -= dt;

    if (this.fbCutsceneTimer > 0) {
      this.fbCutsceneTimer -= dt;
      if (this.fbCutsceneTimer <= 0) {
        this.game.completeStage(4, {
          bonusText: '¡Llenaste tu página del Mundial en plena clase, pero el sapo del salón te subió al Grupo de Facebook!'
        });
      }
      return;
    }

    this.timeLeft -= dt;
    this.hidingAlbum = Boolean(input.down || input.left || this.toggleCoverTemp > 0);

    if (!this.hidingAlbum) {
      this.handPos += this.handDir * this.handSpeed * dt;
      if (this.handPos >= 1) { this.handPos = 1; this.handDir = -1; }
      if (this.handPos <= 0) { this.handPos = 0; this.handDir = 1; }
    }

    this.profTimer -= dt;
    if (this.profState === 'write' && this.profTimer <= 0) {
      this.profState = 'warn';
      this.profTimer = 1.1;
      window.audio.sfxSelect();
    } else if (this.profState === 'warn' && this.profTimer <= 0) {
      this.profState = 'look';
      this.profTimer = 1.85;
      window.audio.sfxAlert();
    } else if (this.profState === 'look') {
      if (!this.hidingAlbum) {
        this.profState = 'write';
        this.profTimer = 2.6;
        this.registerStrike('¡EL PROFE TE PILLÓ CON EL ÁLBUM ABIERTO!');
        return;
      }
      if (this.profTimer <= 0) {
        this.profState = 'write';
        this.profTimer = 2.1 + Math.random() * 1.5;
      }
    }

    this.sapoTimer -= dt;
    if (this.sapoState === 'idle' && this.sapoTimer <= 0) {
      this.sapoState = 'aim';
      this.sapoTimer = 1.25;
    } else if (this.sapoState === 'aim' && this.sapoTimer <= 0) {
      this.sapoState = 'flash';
      this.sapoTimer = 0.7;
      if (!this.hidingAlbum) {
        this.flashAlpha = 0.85;
        window.audio.sfxCameraShutter();
        this.registerStrike('¡FOTO TOMADA PARA EL GRUPO DE FACEBOOK!');
        return;
      }
    } else if (this.sapoState === 'flash' && this.sapoTimer <= 0) {
      this.sapoState = 'idle';
      this.sapoTimer = 3.6 + Math.random() * 1.8;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.timeLeft <= 0) {
      this.game.triggerGameOver(
        '¡SONÓ EL TIMBRE Y NO TERMINASTE DE PEGAR TUS FIGURITAS!',
        'Aprovecha cada vez que el profe escribe de espaldas para pegar rápido en el recuadro verde.'
      );
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    PixelArt.rect(ctx, 0, 0, this.W, 172, '#d8e2dc');
    PixelArt.rect(ctx, 130, 48, 380, 78, '#5c4033');
    PixelArt.rect(ctx, 136, 54, 368, 66, '#1b4332');
    PixelArt.text(ctx, 'CÁLCULO III: ∫ f(x)dx = JALADO', 154, 68, 7, '#e9ecef', 'left', null);
    PixelArt.text(ctx, 'PROHIBIDO ÁLBUM DEL MUNDIAL', 154, 88, 6, '#ffd43b', 'left', null);

    const px = 320;
    const py = 118;
    PixelArt.rect(ctx, px - 14, py - 10, 28, 28, '#495057');
    PixelArt.rect(ctx, px - 10, py - 26, 20, 16, '#e0ac8b');
    PixelArt.rect(ctx, px - 11, py - 30, 22, 6, '#adb5bd');
    if (this.profState === 'look') {
      PixelArt.rect(ctx, px - 7, py - 21, 5, 4, '#ff3b5c');
      PixelArt.rect(ctx, px + 2, py - 21, 5, 4, '#ff3b5c');
      PixelArt.panel(ctx, px + 22, py - 36, 128, 22, '#3b0008', '#ff3b5c');
      PixelArt.text(ctx, '¡¿QUÉ PEGAS AHÍ?!', px + 86, py - 29, 6, '#ffd43b', 'center');
    } else if (this.profState === 'warn') {
      PixelArt.panel(ctx, px + 22, py - 36, 98, 20, '#2b2200', '#ffd43b');
      PixelArt.text(ctx, '[?] VOLTEANDO...', px + 71, py - 30, 6, '#ffd43b', 'center');
    }

    const sx = 548;
    const sy = 138;
    PixelArt.rect(ctx, sx - 14, sy, 28, 26, '#3a86ff');
    PixelArt.rect(ctx, sx - 9, sy - 16, 18, 16, '#d99b72');
    PixelArt.rect(ctx, sx - 10, sy - 20, 20, 5, '#141418');
    if (this.sapoState !== 'idle') {
      PixelArt.rect(ctx, sx - 28, sy - 14, 12, 20, '#111622');
      PixelArt.rect(ctx, sx - 26, sy - 11, 8, 12, this.sapoState === 'flash' ? '#ffffff' : '#ff4d6d');
      PixelArt.panel(ctx, sx - 92, sy - 42, 118, 18, '#102542', '#6be2ff');
      PixelArt.text(ctx, '📸 ¡SAPO CON CEL!', sx - 33, sy - 37, 6, '#ffd43b', 'center');
    }

    PixelArt.rect(ctx, 0, 168, this.W, 192, '#7f4f24');
    PixelArt.rect(ctx, 0, 168, this.W, 6, '#9c6644');

    PixelArt.panel(ctx, 16, 260, 150, 86, this.hidingAlbum ? '#1b4332' : '#241938', this.hidingAlbum ? '#38e54d' : '#ffd43b');
    PixelArt.text(ctx, this.hidingAlbum ? '¡DISIMULANDO!' : 'TAPAR ÁLBUM', 91, 276, 8, '#ffffff', 'center');
    PixelArt.text(ctx, '[ABAJO / S]', 91, 298, 7, '#ffd43b', 'center');
    PixelArt.text(ctx, 'o TOCA AQUÍ', 91, 316, 6, '#a5d8ff', 'center');

    PixelArt.rect(ctx, 188, 178, 396, 170, '#b5179e');
    PixelArt.rect(ctx, 196, 184, 186, 158, '#f8f9fa');
    PixelArt.rect(ctx, 388, 184, 188, 158, '#f1f3f5');
    PixelArt.text(ctx, 'ÁLBUM MUNDIAL FMR', 289, 190, 7, '#7209b7', 'center', null);

    this.stickers.forEach((st, idx) => {
      const pageX = idx < 4 ? 208 : 400;
      const col = idx % 2;
      const row = Math.floor((idx % 4) / 2);
      const bx = pageX + col * 86;
      const by = 208 + row * 64;

      PixelArt.rect(ctx, bx, by, 72, 54, idx === this.currentIdx ? '#d8f3dc' : '#dee2e6');
      PixelArt.rect(ctx, bx + 2, by + 2, 68, 50, '#ffffff');

      if (st.placed) {
        PixelArt.rect(ctx, bx + 3, by + 3, 66, 48, st.color);
        PixelArt.rect(ctx, bx + 6, by + 6, 60, 28, '#fff3bf');
        PixelArt.rect(ctx, bx + 30, by + 10, 12, 10, '#d99b72');
        PixelArt.rect(ctx, bx + 28, by + 20, 16, 12, st.color);
        PixelArt.text(ctx, st.name, bx + 36, by + 38, 6, '#ffffff', 'center', '#000000');
      } else {
        PixelArt.text(ctx, st.code, bx + 36, by + 22, 6, idx === this.currentIdx ? '#2b9348' : '#adb5bd', 'center', null);
      }
    });

    if (!this.hidingAlbum && this.currentIdx < this.stickers.length) {
      const cur = this.stickers[this.currentIdx];
      PixelArt.panel(ctx, 230, 146, 310, 32, '#161129', '#38e54d');
      PixelArt.rect(ctx, 245, 155, 280, 14, '#2b2347');
      PixelArt.rect(ctx, 245 + 280 * 0.37, 153, 280 * 0.26, 18, '#2b9348');
      const cx = 245 + this.handPos * 272;
      PixelArt.rect(ctx, cx - 10, 148, 24, 24, '#ffd43b');
      PixelArt.rect(ctx, cx - 8, 150, 20, 20, cur.color);
    }

    if (this.hidingAlbum) {
      PixelArt.rect(ctx, 184, 175, 406, 176, '#1d3557');
      PixelArt.rect(ctx, 196, 184, 382, 158, '#f1faee');
      for (let ly = 204; ly < 330; ly += 16) {
        PixelArt.rect(ctx, 208, ly, 355, 2, '#a8dadc');
      }
      PixelArt.text(ctx, 'APUNTES DE CLASE (DISIMULANDO...)', 386, 248, 8, '#1d3557', 'center', null);
    }

    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255,255,255,${this.flashAlpha})`;
      ctx.fillRect(0, 0, this.W, this.H);
    }

    if (this.fbCutsceneTimer > 0) {
      PixelArt.rect(ctx, 0, 0, this.W, this.H, 'rgba(10, 12, 24, 0.78)');
      PixelArt.drawFacebookPostModal(ctx, 110, 76, this.timer);
      PixelArt.panel(ctx, 150, 294, 340, 34, '#1877f2', '#ffffff');
      PixelArt.text(ctx, '¡TE SUBIERON AL GRUPO DE FACEBOOK!', 320, 307, 8, '#ffffff', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    if (this.fbCutsceneTimer <= 0) {
      PixelArt.panel(ctx, 8, 6, 624, 38, '#141024', '#f5b942');
      PixelArt.text(ctx, `FIGURITAS: ${this.currentIdx}/8`, 18, 19, 8, '#ffd43b');
      PixelArt.text(ctx, `ROCHES: ${'📸'.repeat(this.strikes)}${'·'.repeat(3 - this.strikes)}`, 235, 19, 8, '#ff4d6d');
      PixelArt.text(ctx, `CLASE: ${Math.ceil(this.timeLeft)}s`, 495, 19, 8, '#6be2ff');
    }

    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 5: PATEAR BOTELLA + PEDIRLE S/ 20 POR YAPE A JOSE FERNANDO VELASQUEZ GARCIA
// ------------------------------------------------------------
class BotellaDiscordStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.phase = 'kick';
    this.aimPos = 0;
    this.aimDir = 1;
    this.bottleX = 430;
    this.bottleDir = 1;
    this.kickAnim = 0;
    this.glassShards = [];
    this.transitionTimer = 0;

    // Fase Discord exclusiva con JOSE FERNANDO VELASQUEZ GARCIA
    this.solesCollected = 0;
    this.targetSoles = 20;
    this.timeLeft = 42;
    this.channels = ['🔊 General', '🔊 Dota-2', '🔊 CS2-Perú', '🔊 Estudio'];
    this.selectedChannel = 0;
    this.joseChannel = 1; // Canal donde está conectado Jose Fernando!
    this.joseMoveTimer = 2.8;
    this.joseConvince = 0;
    this.excuses = [
      '"Aguanta mano estoy en Roshan..."',
      '"Mi Yape está cargando..."',
      '"Oe siempre me pides 20 lucas!"',
      '"Ya mano última vez ah..."'
    ];
    this.currentExcuse = this.excuses[0];

    this.yapePopup = null;
    this.timer = 0;
    this.popups = [];
    this.shake = 0;
  }

  onKeyTap(code) {
    if (this.phase !== 'discord') return;
    if (code === 'ArrowUp' || code === 'KeyW') {
      this.selectedChannel = (this.selectedChannel + 3) % 4;
      window.audio.sfxSelect();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.selectedChannel = (this.selectedChannel + 1) % 4;
      window.audio.sfxSelect();
    }
  }

  onAction(cx, cy) {
    if (this.phase === 'kick') {
      this.kickAnim = 0.35;
      if (Math.abs(this.aimPos - 0.5) <= 0.16) {
        window.audio.sfxGlassShatter();
        this.shake = 12;
        for (let i = 0; i < 28; i++) {
          this.glassShards.push({
            x: this.bottleX,
            y: 238,
            vx: (Math.random() - 0.3) * 260,
            vy: -60 - Math.random() * 180,
            col: i % 2 === 0 ? '#2b9348' : '#80ed99'
          });
        }
        this.phase = 'shatter_msg';
        this.transitionTimer = 2.0;
      } else {
        window.audio.sfxBeatMiss();
        this.popups.push({ x: 265, y: 175, text: '¡APUNTA AL VERDE!', color: '#ffd43b', life: 0.7 });
      }
      return;
    }

    if (this.phase === 'shatter_msg') return;

    // Tocar un canal de voz directamente en la barra izquierda
    if (typeof cx === 'number' && typeof cy === 'number' && cx < 205 && cy > 76 && cy < 290) {
      this.selectedChannel = Math.min(3, Math.max(0, Math.floor((cy - 80) / 48)));
      window.audio.sfxSelect();
      return;
    }

    // ¿Estás en el mismo canal de voz donde está Jose Fernando Velasquez Garcia?
    if (this.selectedChannel !== this.joseChannel) {
      window.audio.sfxBeatMiss();
      this.popups.push({
        x: 410,
        y: 195,
        text: '¡JOSE FERNANDO SE FUE A OTRO CANAL! (MIRA EL PUNTO VERDE)',
        color: '#ffd43b',
        life: 0.9
      });
      return;
    }

    // ¡Rogarle a Jose Fernando Velasquez Garcia por el Yape!
    this.joseConvince += 28;
    window.audio.sfxPocketPush();
    if (this.joseConvince >= 100) {
      this.joseConvince = 0;
      this.solesCollected = Math.min(this.targetSoles, this.solesCollected + 5);
      this.yapePopup = { amount: 5, sender: 'Jose Fernando Velasquez Garcia', timer: 1.5 };
      window.audio.sfxYape();

      if (this.solesCollected >= this.targetSoles) {
        setTimeout(() => {
          if (this.game.state === 'playing') {
            this.game.completeStage(5, {
              bonusText: '¡Jose Fernando Velasquez Garcia te yapeó los S/ 20.00 completos!'
            });
          }
        }, 850);
      } else {
        // Jose Fernando se escapa a otro canal tras yapearte S/ 5!
        this.joseChannel = (this.joseChannel + 1 + Math.floor(Math.random() * 3)) % 4;
        this.joseMoveTimer = 2.6;
        this.currentExcuse = this.excuses[Math.floor(this.solesCollected / 5) % this.excuses.length];
        window.audio.sfxDiscordLeave();
      }
    }
  }

  update(dt) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);
    if (this.kickAnim > 0) this.kickAnim -= dt;

    if (this.phase === 'kick') {
      this.aimPos += this.aimDir * 1.8 * dt;
      if (this.aimPos >= 1) { this.aimPos = 1; this.aimDir = -1; }
      if (this.aimPos <= 0) { this.aimPos = 0; this.aimDir = 1; }
      this.bottleX += this.bottleDir * 52 * dt;
      if (this.bottleX > 465 || this.bottleX < 390) this.bottleDir *= -1;
    } else if (this.phase === 'shatter_msg') {
      this.glassShards.forEach((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 420 * dt;
      });
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0) this.phase = 'discord';
    } else if (this.phase === 'discord') {
      this.timeLeft -= dt;
      if (this.yapePopup) {
        this.yapePopup.timer -= dt;
        if (this.yapePopup.timer <= 0) this.yapePopup = null;
      }

      // Jose Fernando cambia de canal cada pocos segundos para esquivar el préstamo!
      this.joseMoveTimer -= dt;
      if (this.joseMoveTimer <= 0) {
        this.joseMoveTimer = 2.9 + Math.random() * 1.2;
        this.joseChannel = (this.joseChannel + 1 + Math.floor(Math.random() * 3)) % 4;
        window.audio.sfxDiscordLeave();
      }

      if (this.timeLeft <= 0 && this.solesCollected < this.targetSoles) {
        this.game.triggerGameOver(
          '¡NO COMPLETASTE LOS S/ 20 DE YAPE!',
          'Sigue el punto VERDE de Jose Fernando Velasquez Garcia en los canales y toca rápido ACCIÓN.'
        );
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    if (this.phase === 'kick' || this.phase === 'shatter_msg') {
      PixelArt.rect(ctx, 0, 0, this.W, 270, '#19142b');
      PixelArt.rect(ctx, 0, 270, this.W, 90, '#322a47');

      PixelArt.panel(ctx, 115, 14, 410, 38, '#24153d', '#f5b942');
      PixelArt.text(ctx, '¡PATÉALE LA BOTELLA DE VIDRIO A TU AMIGO!', 320, 28, 8, '#ffd43b', 'center');

      PixelArt.rect(ctx, 488, 206, 26, 40, '#e63946');
      PixelArt.rect(ctx, 492, 186, 18, 20, '#d99b72');
      PixelArt.rect(ctx, 490, 181, 22, 6, '#141418');
      PixelArt.rect(ctx, 490, 246, 22, 24, '#1d3557');

      PixelArt.rect(ctx, this.bottleX - 24, 248, 48, 24, '#bc6c25');
      if (this.phase === 'kick') {
        PixelArt.drawGlassBottle(ctx, this.bottleX, 234, 2.4);
        PixelArt.panel(ctx, 175, 86, 290, 48, '#141024', '#38e54d');
        PixelArt.rect(ctx, 195, 106, 250, 14, '#2b2347');
        PixelArt.rect(ctx, 195 + 250 * 0.34, 104, 250 * 0.32, 18, '#38e54d');
        PixelArt.rect(ctx, 195 + this.aimPos * 244, 101, 6, 24, '#ffffff');
      } else {
        this.glassShards.forEach((s) => PixelArt.rect(ctx, s.x, s.y, 6, 6, s.col));
        PixelArt.panel(ctx, 130, 92, 380, 52, '#3d0814', '#ff3b5c');
        PixelArt.text(ctx, '¡¡CRASH!! "¡ME DEBES 20 SOLES!"', 320, 106, 9, '#ffd43b', 'center');
        PixelArt.text(ctx, 'Llamando a Jose Fernando en Discord...', 320, 126, 7, '#00f5d4', 'center');
      }

      const sergioKickX = this.kickAnim > 0 ? this.bottleX - 42 : 240;
      PixelArt.drawSergio(ctx, sergioKickX, 240, 2.5, this.kickAnim > 0 ? 'kick' : 'run', this.timer * 8);
    } else {
      // DISCORD DEDICADO A JOSE FERNANDO VELASQUEZ GARCIA
      PixelArt.rect(ctx, 0, 0, this.W, this.H, '#1e1f22');
      PixelArt.rect(ctx, 0, 52, 204, this.H - 52, '#2b2d31');
      PixelArt.rect(ctx, 204, 52, this.W - 204, this.H - 52, '#313338');

      PixelArt.panel(ctx, 6, 4, 628, 44, '#4a154b', '#00f5d4');
      PixelArt.text(ctx, `YAPE: S/ ${this.solesCollected.toFixed(2)} / S/ 20.00`, 20, 18, 9, '#00f5d4');
      PixelArt.text(ctx, `TIEMPO: ${Math.ceil(this.timeLeft)}s`, 495, 18, 9, this.timeLeft < 10 ? '#ff3b5c' : '#ffd43b');

      PixelArt.text(ctx, 'BUSCA A JOSE FERNANDO:', 12, 62, 6, '#b5bac1', 'left', null);
      this.channels.forEach((ch, idx) => {
        const active = idx === this.selectedChannel;
        const hasJose = idx === this.joseChannel;
        const cy = 80 + idx * 48;
        PixelArt.rect(ctx, 10, cy, 184, 40, active ? '#404249' : '#232428');
        if (active) PixelArt.rect(ctx, 10, cy, 4, 40, '#5865f2');
        PixelArt.text(ctx, ch, 20, cy + 15, 7, active ? '#ffffff' : '#949ba4', 'left', null);
        if (hasJose) {
          PixelArt.rect(ctx, 152, cy + 12, 34, 16, '#23a55a');
          PixelArt.text(ctx, 'AQUÍ', 169, cy + 16, 6, '#ffffff', 'center', null);
        }
      });
      PixelArt.text(ctx, '[W/S o TOCA CANAL]', 102, 286, 6, '#ffd43b', 'center');

      // Sala principal con el perfil grande de JOSE FERNANDO VELASQUEZ GARCIA
      if (this.selectedChannel === this.joseChannel) {
        PixelArt.panel(ctx, 232, 70, 380, 190, '#111214', '#23a55a');
        // Avatar con aro verde brillante hablando
        PixelArt.rect(ctx, 388, 84, 68, 68, '#23a55a');
        PixelArt.rect(ctx, 393, 89, 58, 58, '#5865f2');
        PixelArt.rect(ctx, 408, 102, 28, 26, '#e0ac8b');
        PixelArt.rect(ctx, 406, 96, 32, 8, '#1b1d21');
        PixelArt.rect(ctx, 413, 110, 6, 5, '#111');
        PixelArt.rect(ctx, 425, 110, 6, 5, '#111');

        PixelArt.text(ctx, 'JOSE FERNANDO VELASQUEZ GARCIA', 422, 162, 7, '#ffffff', 'center');
        PixelArt.text(ctx, this.currentExcuse, 422, 180, 6, '#ffd43b', 'center');

        // Barra grande para rogarle el Yape
        PixelArt.rect(ctx, 272, 202, 300, 18, '#2b2d31');
        PixelArt.rect(ctx, 272, 202, Math.round(this.joseConvince * 3), 18, '#9b5de5');
        PixelArt.text(ctx, '¡TOCA ACCIÓN RÁPIDO PARA QUE TE YAPEE!', 422, 230, 6, '#38e54d', 'center');
      } else {
        PixelArt.panel(ctx, 232, 100, 380, 120, '#18191c', '#ff4d6d');
        PixelArt.text(ctx, 'CANAL VACÍO...', 422, 134, 9, '#949ba4', 'center');
        PixelArt.text(ctx, '¡Jose Fernando saltó al canal marcado en VERDE!', 422, 164, 6, '#ffd43b', 'center');
      }

      PixelArt.rect(ctx, 220, 274, 404, 70, '#232428');
      PixelArt.drawSergio(ctx, 248, 314, 1.6, 'idle', this.timer * 5);
      PixelArt.text(ctx, '"Oe Jose Fernando yapéame 20 soles porfaaa 🙏"', 280, 304, 6, '#00f5d4', 'left', null);

      if (this.yapePopup) {
        PixelArt.drawYapeCard(ctx, 335, 135, this.yapePopup.amount, 'Jose Fernando Velasquez');
      }
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));
    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 6: ALQUILER DE BANQUITOS NEGROS EN LA COLA DEL BANCO DE LA NACIÓN
// ------------------------------------------------------------
class SillasStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 92;
    this.sergioY = 290;
    this.carried = 4; // Lleva hasta 4 banquitos redondos negros
    this.money = 0;
    this.targetMoney = 105; // S/ 105 (7 alquileres de S/ 15)
    this.timeLeft = 48;

    // 5 Personas haciendo cola afuera del Banco de la Nación!
    this.queueSlots = [180, 265, 350, 435, 520].map((qx, i) => ({
      x: qx,
      state: i % 2 === 0 ? 'want_stool' : 'standing', // 'standing' | 'want_stool' | 'seated' | 'stool_left'
      timer: 2.0 + i * 1.1,
      shirt: ['#3a86ff', '#e63946', '#2a9d8f', '#8338ec', '#fb8500'][i]
    }));

    this.mouseTargetX = null;
    this.timer = 0;
    this.animFrame = 0;
    this.popups = [];
  }

  interactNearest() {
    // 1. Si pasa junto a un banquito dejado en el piso -> recogerlo!
    for (const slot of this.queueSlots) {
      if (slot.state === 'stool_left' && Math.abs(this.sergioX - slot.x) < 42) {
        slot.state = 'standing';
        slot.timer = 2.5 + Math.random() * 2.5;
        this.carried = Math.min(4, this.carried + 1);
        window.audio.sfxPickup();
        this.popups.push({ x: slot.x, y: 215, text: '¡BANQUITO RECUPERADO!', color: '#6be2ff', life: 0.8 });
        return true;
      }
    }

    // 2. Si está junto a alguien cansado en la cola del Banco de la Nación -> alquilarle banquito negro!
    for (const slot of this.queueSlots) {
      if (slot.state === 'want_stool' && Math.abs(this.sergioX - slot.x) < 44) {
        if (this.carried <= 0) {
          this.popups.push({ x: this.sergioX, y: 225, text: '¡RECARGA BANQUITOS A LA IZQ!', color: '#ffd43b', life: 0.8 });
          return true;
        }
        this.carried--;
        slot.state = 'seated';
        slot.timer = 5.5 + Math.random() * 2.5;
        this.money = Math.min(this.targetMoney, this.money + 15);
        window.audio.sfxYape();
        this.popups.push({ x: slot.x, y: 205, text: '+S/ 15 ALQUILER!', color: '#38e54d', life: 0.9 });
        return true;
      }
    }
    return false;
  }

  onAction(cx, cy) {
    if (this.interactNearest()) return;

    // En celular o PC: tocar sobre una persona de la cola lleva a Sergio directo hacia ella!
    if (typeof cx === 'number' && typeof cy === 'number' && cy > 70) {
      this.mouseTargetX = cx;
    }
  }

  update(dt, input) {
    this.timer += dt;
    this.timeLeft -= dt;

    let vx = 0;
    if (input.left) vx -= 1;
    if (input.right) vx += 1;

    const speed = 185;
    if (vx !== 0) {
      this.mouseTargetX = null;
      this.sergioX += vx * speed * dt;
      this.animFrame += dt * 11;
    } else if (this.mouseTargetX !== null) {
      const dx = this.mouseTargetX - this.sergioX;
      if (Math.abs(dx) > 8) {
        this.sergioX += Math.sign(dx) * speed * dt;
        this.animFrame += dt * 11;
      } else {
        this.mouseTargetX = null;
        this.interactNearest();
      }
    }

    this.sergioX = Math.max(42, Math.min(this.W - 42, this.sergioX));

    // Recarga automática al pasar por su puesto de banquitos a la izquierda!
    if (this.carried < 4 && this.sergioX <= 86) {
      this.carried = 4;
      window.audio.sfxPickup();
      this.popups.push({ x: 75, y: 225, text: '¡4 BANQUITOS LISTOS!', color: '#ffd43b', life: 0.7 });
    }

    // También recoge automáticamente banquitos sueltos en la vereda al pasar encima!
    this.queueSlots.forEach((slot) => {
      if (slot.state === 'stool_left' && Math.abs(this.sergioX - slot.x) < 26 && this.carried < 4) {
        slot.state = 'standing';
        slot.timer = 2.5 + Math.random() * 2;
        this.carried++;
        window.audio.sfxPickup();
        this.popups.push({ x: slot.x, y: 220, text: '¡RECOGER OK!', color: '#6be2ff', life: 0.65 });
      }
    });

    // Dinámica clara de la Cola del Banco de la Nación
    this.queueSlots.forEach((slot) => {
      slot.timer -= dt;
      if (slot.state === 'standing' && slot.timer <= 0) {
        slot.state = 'want_stool';
        slot.timer = 7.5; // Tiempo que aguanta pidiendo silla
      } else if (slot.state === 'want_stool' && slot.timer <= 0) {
        slot.state = 'standing';
        slot.timer = 3.0;
        this.popups.push({ x: slot.x, y: 210, text: '¡SE CANSÓ DE ESPERAR!', color: '#ff4d6d', life: 0.8 });
      } else if (slot.state === 'seated' && slot.timer <= 0) {
        // ¡Avanzó la ventanilla! El cliente entra y deja tu banquito negro en el suelo (recógelo antes que se lo lleven!)
        slot.state = 'stool_left';
        slot.timer = 5.5;
      } else if (slot.state === 'stool_left' && slot.timer <= 0) {
        // ¡Un vivo se llevó tu banquito descuidado!
        slot.state = 'standing';
        slot.timer = 2.5;
        this.money = Math.max(0, this.money - 15);
        window.audio.sfxBeatMiss();
        this.popups.push({ x: slot.x, y: 210, text: '¡SE LLEVARON TU BANQUITO! -S/15', color: '#ff3b5c', life: 1.0 });
      }
    });

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.money >= this.targetMoney) {
      this.game.completeStage(6, {
        bonusText: '¡Forraste S/ 105 alquilando banquitos negros en la cola del Banco de la Nación!'
      });
      return;
    }

    if (this.timeLeft <= 0) {
      this.game.triggerGameOver(
        '¡CERRÓ EL BANCO DE LA NACIÓN!',
        'Camina hacia la gente que pide silla (+S/15) y recoge los banquitos vacíos antes que parpadeen y se pierdan.'
      );
    }
  }

  render(ctx) {
    // Sol abrazador y fachada icónica del BANCO DE LA NACIÓN
    PixelArt.rect(ctx, 0, 48, this.W, 192, '#74c0fc');
    PixelArt.rect(ctx, 565, 64, 34, 34, '#ffd43b'); // solazo

    // Edificio del Banco de la Nación
    PixelArt.rect(ctx, 132, 74, 486, 170, '#e9ecef');
    PixelArt.rect(ctx, 132, 74, 486, 34, '#d62828'); // franja roja clásica BN
    PixelArt.rect(ctx, 132, 108, 486, 6, '#343a40');
    PixelArt.text(ctx, 'BANCO DE LA NACIÓN', 375, 86, 11, '#ffffff', 'center', '#590a1b');

    // Ventanillas y puerta del banco a la derecha
    PixelArt.rect(ctx, 165, 132, 110, 56, '#a8dadc');
    PixelArt.rect(ctx, 315, 132, 110, 56, '#a8dadc');
    PixelArt.rect(ctx, 535, 146, 64, 98, '#1d3557'); // entrada principal
    PixelArt.text(ctx, 'CAJA', 567, 132, 7, '#1d3557', 'center', null);

    // Vereda ancha para la cola y pista abajo
    PixelArt.rect(ctx, 0, 244, this.W, 74, '#adb5bd');
    PixelArt.rect(ctx, 0, 318, this.W, 42, '#343a40');
    PixelArt.rect(ctx, 0, 314, this.W, 5, '#ffd43b');

    // Puesto izquierdo de Banquitos de Plástico Negros de Sergio
    PixelArt.panel(ctx, 12, 186, 98, 72, '#1b1f2a', '#ffd43b');
    PixelArt.text(ctx, 'TUS SILLAS', 61, 194, 6, '#ffd43b', 'center');
    for (let s = 0; s < 3; s++) {
      PixelArt.drawBlackPlasticStool(ctx, 44, 240 - s * 11, 1.35);
      PixelArt.drawBlackPlasticStool(ctx, 78, 240 - s * 11, 1.35);
    }

    // Dibujar a las 5 personas en la Cola del Banco de la Nación
    this.queueSlots.forEach((slot) => {
      const qx = slot.x;
      const qy = 258;

      if (slot.state === 'stool_left') {
        // Banquito negro solito en la vereda parpadeando para que lo recojas!
        if (Math.floor(this.timer * 10) % 2 === 0 || slot.timer > 2.2) {
          PixelArt.drawBlackPlasticStool(ctx, qx, qy + 8, 1.7);
        }
        PixelArt.panel(ctx, qx - 38, qy - 36, 76, 20, '#102542', '#6be2ff');
        PixelArt.text(ctx, '¡RECOGER!', qx, qy - 30, 6, '#ffffff', 'center');
      } else {
        // Si está sentado, dibujar el banquito negro debajo de la persona!
        const sitOffset = slot.state === 'seated' ? 8 : 0;
        if (slot.state === 'seated') {
          PixelArt.drawBlackPlasticStool(ctx, qx, qy + 10, 1.65);
        }
        // Persona en la cola mirando hacia la puerta del banco (derecha)
        PixelArt.rect(ctx, qx - 7, qy - 4 + sitOffset, 14, 16 - sitOffset * 0.5, '#2b2d42'); // pantalón
        PixelArt.rect(ctx, qx - 9, qy - 24 + sitOffset, 18, 20, slot.shirt);
        PixelArt.rect(ctx, qx - 7, qy - 38 + sitOffset, 14, 14, '#e0ac8b');
        PixelArt.rect(ctx, qx - 8, qy - 42 + sitOffset, 16, 5, '#343a40');

        if (slot.state === 'want_stool') {
          PixelArt.panel(ctx, qx - 38, qy - 74, 76, 28, '#143622', '#38e54d');
          PixelArt.drawBlackPlasticStool(ctx, qx - 20, qy - 59, 0.9);
          PixelArt.text(ctx, '+S/15', qx + 12, qy - 64, 7, '#baffc4', 'center');
        } else if (slot.state === 'seated') {
          PixelArt.text(ctx, '😌', qx, qy - 56 + sitOffset, 8, '#ffffff', 'center');
        }
      }
    });

    // Sergio caminando por el frente de la cola con sus banquitos negros en brazo
    PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 2.1, 'walk', this.animFrame);
    for (let i = 0; i < this.carried; i++) {
      PixelArt.drawBlackPlasticStool(ctx, this.sergioX + 18, this.sergioY - 4 - i * 11, 1.35);
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 6, p.color, 'center'));

    // HUD Superior claro
    PixelArt.panel(ctx, 8, 4, 624, 42, '#141024', '#f5b942');
    PixelArt.drawBlackPlasticStool(ctx, 28, 26, 1.25);
    PixelArt.text(ctx, `GANANCIA: S/ ${this.money} / S/ ${this.targetMoney}`, 48, 18, 8, '#38e54d');
    PixelArt.text(ctx, `EN MANO: ${this.carried}/4`, 315, 18, 8, '#ffd43b');
    PixelArt.text(ctx, `CIERRE: ${Math.ceil(this.timeLeft)}s`, 485, 18, 8, '#6be2ff');
  }
}

// ------------------------------------------------------------
// ETAPA 8 (GRAN FINAL): DUELO DE TIRO AL PIE DEL PROFE GARDIN
// ------------------------------------------------------------
class ProfePieStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 320;
    this.sergioY = 316;
    this.lives = 3;
    this.invuln = 0;

    this.hits = 0;
    this.targetHits = 6;

    this.profeX = 320;
    this.profeY = 122;
    this.profeVx = 148;
    this.hopTimer = 0;
    this.throwTimer = 1.1;
    this.hitboxes = { feetBox: { x: 300, y: 150, w: 40, h: 20 }, folderBox: { x: 330, y: 118, w: 24, h: 28 } };

    this.wind = 38;
    this.windTimer = 4.5;
    this.shootCooldown = 0;

    this.shots = [];
    this.examPapers = [];
    this.campusDogs = [];
    this.dogTimer = 3.5;

    this.timer = 0;
    this.popups = [];
    this.shake = 0;
  }

  onAction(cx) {
    if (this.shootCooldown > 0) return;

    if (typeof cx === 'number' && Math.abs(cx - this.sergioX) > 45) {
      this.sergioX += Math.sign(cx - this.sergioX) * 28;
      this.sergioX = Math.max(55, Math.min(this.W - 55, this.sergioX));
    }

    this.shootCooldown = 0.34;
    window.audio.sfxShoot();
    this.shots.push({
      x: this.sergioX + 10,
      y: this.sergioY - 18,
      vx: this.wind * 0.85,
      vy: -365
    });
  }

  update(dt, input) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.hopTimer > 0) this.hopTimer -= dt;
    if (this.invuln > 0) this.invuln -= dt;

    const moveSpeed = 215;
    if (input.left) this.sergioX -= moveSpeed * dt;
    if (input.right) this.sergioX += moveSpeed * dt;
    this.sergioX = Math.max(48, Math.min(this.W - 48, this.sergioX));

    this.windTimer -= dt;
    if (this.windTimer <= 0) {
      this.windTimer = 4.2;
      this.wind = (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * 55);
    }

    const speedBoost = 1 + (this.hits * 0.16);
    this.profeX += this.profeVx * speedBoost * dt;
    if (this.profeX < 95) {
      this.profeX = 95;
      this.profeVx = Math.abs(this.profeVx);
    } else if (this.profeX > this.W - 95) {
      this.profeX = this.W - 95;
      this.profeVx = -Math.abs(this.profeVx);
    }
    if (Math.random() < 1.3 * dt) {
      this.profeVx *= -1;
    }

    this.throwTimer -= dt;
    if (this.throwTimer <= 0) {
      this.throwTimer = Math.max(0.55, 1.15 - this.hits * 0.08);
      const aimAngle = Math.atan2(this.sergioY - this.profeY, this.sergioX - this.profeX);
      const speed = 195 + this.hits * 16;
      this.examPapers.push({
        x: this.profeX,
        y: this.profeY + 12,
        vx: Math.cos(aimAngle) * speed,
        vy: Math.sin(aimAngle) * speed
      });
    }

    this.dogTimer -= dt;
    if (this.dogTimer <= 0) {
      this.dogTimer = 3.8 + Math.random() * 2.0;
      const fromLeft = Math.random() < 0.5;
      this.campusDogs.push({
        x: fromLeft ? -25 : this.W + 25,
        y: 215 + Math.random() * 35,
        vx: fromLeft ? 105 : -105
      });
    }

    for (let i = this.campusDogs.length - 1; i >= 0; i--) {
      const d = this.campusDogs[i];
      d.x += d.vx * dt;
      if (d.x < -50 || d.x > this.W + 50) this.campusDogs.splice(i, 1);
    }

    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      let hitDog = false;
      for (const d of this.campusDogs) {
        if (Math.abs(s.x - d.x) < 20 && Math.abs(s.y - d.y) < 14) {
          hitDog = true;
          window.audio.sfxBeatMiss();
          this.popups.push({ x: d.x, y: d.y - 22, text: '¡CUIDADO CON FIRULAIS!', color: '#ffd43b', life: 0.9 });
          break;
        }
      }
      if (hitDog) {
        this.shots.splice(i, 1);
        continue;
      }

      const fb = this.hitboxes.folderBox;
      if (s.x >= fb.x && s.x <= fb.x + fb.w && s.y >= fb.y && s.y <= fb.y + fb.h) {
        window.audio.sfxBump();
        this.popups.push({ x: s.x, y: s.y - 14, text: '¡BLOQUEÓ CON EL FÓLDER!', color: '#adb5bd', life: 0.7 });
        this.shots.splice(i, 1);
        continue;
      }

      const ft = this.hitboxes.feetBox;
      if (s.x >= ft.x && s.x <= ft.x + ft.w && s.y >= ft.y && s.y <= ft.y + ft.h) {
        this.hits++;
        this.hopTimer = 0.85;
        this.shake = 8;
        window.audio.sfxTackle();
        this.popups.push({
          x: this.profeX,
          y: ft.y - 18,
          text: `¡¡TIRO EN EL PIE!! (${this.hits}/${this.targetHits})`,
          color: '#38e54d',
          life: 1.0
        });
        this.shots.splice(i, 1);

        if (this.hits >= this.targetHits) {
          this.game.completeStage(8, {
            easterEggEnding: true,
            bonusText: '¡Le diste 6 veces en el pie al Profe Gardin, arruinaste sus mocasines y cerraste la saga F.M.R. con honor!'
          });
          return;
        }
        continue;
      }

      if (s.y < 52) this.shots.splice(i, 1);
    }

    for (let i = this.examPapers.length - 1; i >= 0; i--) {
      const ex = this.examPapers[i];
      ex.x += ex.vx * dt;
      ex.y += ex.vy * dt;

      if (this.invuln <= 0 && Math.abs(ex.x - this.sergioX) < 22 && Math.abs(ex.y - this.sergioY) < 22) {
        this.lives--;
        this.invuln = 1.1;
        this.shake = 8;
        window.audio.sfxBump();
        this.popups.push({ x: this.sergioX, y: this.sergioY - 40, text: '¡TE CAYÓ UN 05 PARCIAL!', color: '#ff3b5c', life: 0.95 });
        this.examPapers.splice(i, 1);
        if (this.lives <= 0) {
          this.game.triggerGameOver(
            '¡EL PROFE GARDIN TE JALÓ EL CICLO A PURO 05!',
            'Esquiva las hojas de examen con IZQ/DER, compensa la flecha de VIENTO y apunta directo a los zapatos del Profe Gardin.'
          );
          return;
        }
        continue;
      }

      if (ex.y > this.H + 20 || ex.x < -20 || ex.x > this.W + 20) {
        this.examPapers.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    PixelArt.rect(ctx, 0, 50, this.W, 130, '#3a506b');
    for (let col = 40; col < this.W; col += 110) {
      PixelArt.rect(ctx, col, 58, 22, 118, '#ced4da');
    }
    PixelArt.rect(ctx, 0, 152, this.W, 208, '#6c757d');
    for (let row = 165; row < 350; row += 36) {
      PixelArt.rect(ctx, 0, row, this.W, 2, '#5a6268');
    }

    const predictedX = this.sergioX + 10 + (this.wind * 0.85) * ((this.sergioY - 160) / 365);
    PixelArt.rect(ctx, predictedX - 8, 156, 16, 3, 'rgba(56, 229, 77, 0.75)');
    PixelArt.rect(ctx, predictedX - 1, 150, 3, 15, 'rgba(56, 229, 77, 0.75)');

    this.hitboxes = PixelArt.drawProfeGardinBoss(ctx, this.profeX, this.profeY, this.timer, this.hopTimer);
    PixelArt.text(ctx, '⬇ PIE ⬇', this.profeX, this.profeY + 52, 6, '#ffd43b', 'center');

    this.campusDogs.forEach((d) => {
      PixelArt.drawGuardDog(ctx, d.x, d.y, this.timer * 9, d.vx < 0, false);
    });

    this.examPapers.forEach((ex) => {
      PixelArt.rect(ctx, ex.x - 9, ex.y - 11, 18, 22, '#ffffff');
      PixelArt.text(ctx, '05', ex.x, ex.y - 5, 7, '#e63946', 'center', null);
    });

    this.shots.forEach((s) => {
      PixelArt.rect(ctx, s.x - 4, s.y - 6, 8, 12, '#ffd43b');
      PixelArt.rect(ctx, s.x - 2, s.y - 4, 4, 8, '#9d4edd');
    });

    if (this.invuln <= 0 || Math.floor(this.invuln * 16) % 2 === 0) {
      PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 2.1, 'idle', this.timer * 6);
      PixelArt.rect(ctx, this.sergioX + 6, this.sergioY - 22, 8, 18, '#ff9f1c');
      PixelArt.rect(ctx, this.sergioX + 7, this.sergioY - 26, 6, 5, '#9d4edd');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    PixelArt.panel(ctx, 8, 4, 624, 44, '#1b0d26', '#ff3b5c');
    PixelArt.text(ctx, `IMPACTOS EN EL PIE: ${this.hits}/${this.targetHits}`, 18, 18, 8, '#38e54d');
    const windStr = this.wind > 0 ? `VIENTO ➡ +${Math.round(this.wind)}` : `VIENTO ⬅ ${Math.round(this.wind)}`;
    PixelArt.text(ctx, windStr, 315, 18, 7, '#6be2ff');
    PixelArt.text(ctx, 'VIDAS: ' + '♥'.repeat(this.lives), 495, 18, 8, '#ff4d6d');

    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 9 (BOSS FINAL): STREET FIGHTER — SERGIO vs EL DIABLO (SU ALTER EGO)
// ------------------------------------------------------------
class DiabloBossStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.floorY = 286;

    // SERGIO MIRANDA MURRIETA
    this.pX = 165;
    this.pY = this.floorY;
    this.pVy = 0;
    this.pHp = 100;
    this.pSuper = 40; // Barra de Hadouken de Chicha!
    this.pState = 'idle';
    this.pStateTimer = 0;
    this.comboStep = 0;
    this.blocking = false;

    // EL DIABLO (Alter Ego Malvado)
    this.bX = 475;
    this.bY = this.floorY;
    this.bVy = 0;
    this.bHp = 100;
    this.bState = 'idle';
    this.bStateTimer = 0;
    this.aiTimer = 0.8;

    this.projectiles = []; // Hadoukens morados de Sergio y Flamas Rojas de El Diablo
    this.sparks = [];
    this.popups = [];
    this.roundTime = 99;
    this.koTimer = 0;
    this.announceTimer = 1.3;
    this.timer = 0;
    this.shake = 0;
  }

  onKeyTap(code) {
    if (this.koTimer > 0) return;
    if ((code === 'ArrowUp' || code === 'KeyW') && this.pY >= this.floorY - 2) {
      this.pVy = -370;
      window.audio.sfxPocketPush();
    }
  }

  fireHadouken() {
    if (this.pSuper < 30 || this.pStateTimer > 0.1) return;
    this.pSuper -= 30;
    this.pState = 'hadouken';
    this.pStateTimer = 0.32;
    const dir = this.bX >= this.pX ? 1 : -1;
    window.audio.sfxHadouken();
    this.projectiles.push({
      owner: 'sergio',
      x: this.pX + dir * 32,
      y: this.pY - 12,
      vx: dir * 310,
      color: '#c77dff'
    });
    this.popups.push({ x: this.pX, y: this.pY - 58, text: '¡¡CHICHA-DOUKEN!!', color: '#e0aaff', life: 0.7 });
  }

  onAction(cx, cy) {
    if (this.koTimer > 0 || this.announceTimer > 0.4) return;

    // Si tocó el botón especial de HADOUKEN en pantalla (abajo centro/izquierda)
    if (typeof cx === 'number' && typeof cy === 'number' && cx >= 235 && cx <= 405 && cy >= 312) {
      this.fireHadouken();
      return;
    }

    if (this.pState === 'hurt') return;

    const dist = Math.abs(this.bX - this.pX);
    const dir = this.bX >= this.pX ? 1 : -1;

    // Si está lejos y tiene la barra llena, lanza Hadouken automático para que sea fluido en celular y PC!
    if (dist > 135 && this.pSuper >= 50) {
      this.fireHadouken();
      return;
    }

    // Combo cuerpo a cuerpo estilo Street Fighter (Jab -> Recto -> Patada Giratoria!)
    this.comboStep = (this.comboStep + 1) % 3;
    this.pState = this.comboStep === 2 ? 'kick' : 'punch';
    this.pStateTimer = 0.24;
    this.pX += dir * 14; // pequeño avance de ataque
    window.audio.sfxPunch();

    if (dist < 76 && Math.abs(this.bY - this.pY) < 48) {
      const dmg = this.comboStep === 2 ? 12 : 7;
      this.damageBoss(dmg, this.comboStep === 2 ? '¡¡PATADÓN MACETA!!' : '¡POW!');
    }
  }

  damageBoss(dmg, label) {
    this.bHp = Math.max(0, this.bHp - dmg);
    this.pSuper = Math.min(100, this.pSuper + 14);
    this.bState = 'hurt';
    this.bStateTimer = 0.28;
    const pushDir = this.bX >= this.pX ? 1 : -1;
    this.bX = Math.max(55, Math.min(this.W - 55, this.bX + pushDir * 22));
    this.shake = 7;
    this.spawnHitSparks((this.pX + this.bX) / 2, this.bY - 14, '#ffd43b');
    this.popups.push({ x: this.bX, y: this.bY - 56, text: label, color: '#38e54d', life: 0.65 });

    if (this.bHp <= 0 && this.koTimer <= 0) {
      this.bState = 'ko';
      this.koTimer = 2.2;
      this.shake = 14;
      window.audio.sfxKO();
    }
  }

  damageSergio(dmg, label) {
    if (this.blocking) {
      // ¡GUARDIA STREET FIGHTER!
      const chip = Math.max(1, Math.round(dmg * 0.15));
      this.pHp = Math.max(1, this.pHp - chip);
      this.pSuper = Math.min(100, this.pSuper + 10);
      window.audio.sfxPocketPush();
      this.spawnHitSparks(this.pX, this.pY - 12, '#6be2ff');
      this.popups.push({ x: this.pX, y: this.pY - 52, text: '¡BLOQUEO!', color: '#6be2ff', life: 0.55 });
      return;
    }

    this.pHp = Math.max(0, this.pHp - dmg);
    this.pState = 'hurt';
    this.pStateTimer = 0.3;
    this.shake = 8;
    window.audio.sfxBump();
    this.spawnHitSparks(this.pX, this.pY - 12, '#ff3b5c');
    this.popups.push({ x: this.pX, y: this.pY - 54, text: label, color: '#ff3b5c', life: 0.7 });

    if (this.pHp <= 0) {
      this.game.triggerGameOver(
        '¡EL DIABLO SE QUEDÓ CON TU CASI NADA!',
        'Salta (▲) sus fuegos bajos, retrocede para BLOQUEAR y usa combos + CHICHA-DOUKEN.'
      );
    }
  }

  spawnHitSparks(x, y, color) {
    for (let i = 0; i < 10; i++) {
      this.sparks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 240,
        vy: (Math.random() - 0.5) * 240,
        color,
        life: 0.25
      });
    }
  }

  update(dt, input) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 22);

    if (this.koTimer > 0) {
      this.koTimer -= dt;
      if (this.koTimer <= 0) {
        this.game.completeStage(9, {
          easterEggEnding: true,
          bonusText: '¡¡K.O.!! Derrotaste a tu alter ego EL DIABLO y recuperaste tu honor!'
        });
      }
      return;
    }

    if (this.announceTimer > 0) this.announceTimer -= dt;
    this.roundTime = Math.max(0, this.roundTime - dt * 0.7);
    this.pSuper = Math.min(100, this.pSuper + 7 * dt);

    // Salto continuo si pulsa arriba en D-Pad
    if (input.up && this.pY >= this.floorY - 2) {
      this.pVy = -370;
    }

    // Física vertical de Sergio
    this.pY += this.pVy * dt;
    if (this.pY < this.floorY) {
      this.pVy += 920 * dt;
    } else {
      this.pY = this.floorY;
      this.pVy = 0;
    }

    // Movimiento horizontal y Bloqueo hacia atrás (clásico de Street Fighter!)
    const bossOnRight = this.bX >= this.pX;
    this.blocking = false;
    if (this.pStateTimer <= 0) {
      let move = 0;
      if (input.left) move -= 1;
      if (input.right) move += 1;

      if ((bossOnRight && move < 0) || (!bossOnRight && move > 0) || input.down) {
        this.blocking = true;
      }

      if (move !== 0 && !input.down) {
        this.pX += move * 195 * dt;
        this.pState = this.blocking ? 'block' : 'run';
      } else {
        this.pState = input.down ? 'block' : 'idle';
      }
    } else {
      this.pStateTimer -= dt;
    }
    this.pX = Math.max(48, Math.min(this.W - 48, this.pX));

    // Física vertical e IA de EL DIABLO
    this.bY += this.bVy * dt;
    if (this.bY < this.floorY) {
      this.bVy += 920 * dt;
    } else {
      this.bY = this.floorY;
      this.bVy = 0;
    }

    if (this.bStateTimer > 0) {
      this.bStateTimer -= dt;
      if (this.bState === 'kick') {
        const dirToPlayer = Math.sign(this.pX - this.bX) || -1;
        this.bX += dirToPlayer * 235 * dt;
      }
    } else {
      this.bState = 'walk';
      const dist = this.pX - this.bX;
      if (Math.abs(dist) > 85) {
        this.bX += Math.sign(dist) * 115 * dt;
      }

      this.aiTimer -= dt;
      if (this.aiTimer <= 0 && this.announceTimer <= 0) {
        const rage = this.bHp < 50 ? 0.72 : 1.0;
        this.aiTimer = (0.85 + Math.random() * 0.65) * rage;
        const roll = Math.random();

        if (Math.abs(dist) < 78) {
          // Golpe directo del Diablo!
          this.bState = 'punch';
          this.bStateTimer = 0.32;
          window.audio.sfxPunch();
          this.damageSergio(12, '¡GARRA DEL DIABLO!');
        } else if (roll < 0.48) {
          // Lanzar Flama Roja baja (se puede saltar o bloquear!)
          this.bState = 'fireball';
          this.bStateTimer = 0.35;
          const dir = Math.sign(dist) || -1;
          window.audio.sfxShoot();
          this.projectiles.push({
            owner: 'diablo',
            x: this.bX + dir * 28,
            y: this.floorY - 4,
            vx: dir * 255,
            color: '#ff2a55'
          });
        } else if (roll < 0.82) {
          // Patada voladora de El Diablo!
          this.bState = 'kick';
          this.bStateTimer = 0.48;
          this.bVy = -260;
          window.audio.sfxAlert();
        } else {
          // Teletransporte sombrío!
          this.spawnHitSparks(this.bX, this.bY - 15, '#ff2a55');
          this.bX = this.pX > 320 ? 110 : 530;
          window.audio.sfxPocketPush();
        }
      }
    }
    this.bX = Math.max(48, Math.min(this.W - 48, this.bX));

    // Daño si la patada voladora del Diablo alcanza a Sergio
    if (this.bState === 'kick' && this.bStateTimer > 0.15 && Math.abs(this.bX - this.pX) < 42 && Math.abs(this.bY - this.pY) < 38) {
      this.bStateTimer = 0.1;
      this.damageSergio(14, '¡RODILLAZO INFERNAL!');
    }

    // Proyectiles (Chicha-douken vs Flama Roja)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;

      if (pr.owner === 'sergio' && Math.abs(pr.x - this.bX) < 28 && Math.abs(pr.y - (this.bY - 10)) < 38) {
        this.damageBoss(15, '¡¡IMPACTO DE CHICHA!!');
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.owner === 'diablo' && Math.abs(pr.x - this.pX) < 24 && Math.abs(pr.y - this.pY) < 28) {
        this.damageSergio(13, '¡FLAMA DEL DIABLO!');
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.x < -30 || pr.x > this.W + 30) this.projectiles.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 28 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.roundTime <= 0) {
      if (this.pHp >= this.bHp) this.damageBoss(999, '¡TIEMPO GANADO!');
      else this.damageSergio(999, '¡SE ACABÓ EL TIEMPO!');
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Escenario Templo Nocturno de la Selva estilo Street Fighter II!
    PixelArt.rect(ctx, 0, 0, this.W, 255, '#190b1e');
    PixelArt.rect(ctx, 0, 145, this.W, 110, '#2b132e');
    PixelArt.drawPalm(ctx, 68, 252);
    PixelArt.drawPalm(ctx, 572, 252);

    // Antorchas selváticas flameando al fondo
    [165, 475].forEach((tx) => {
      PixelArt.rect(ctx, tx - 6, 178, 12, 74, '#5c4033');
      const fl = Math.floor(this.timer * 12) % 2 === 0 ? 18 : 12;
      PixelArt.rect(ctx, tx - 10, 178 - fl, 20, fl, '#ff3b5c');
      PixelArt.rect(ctx, tx - 6, 182 - fl, 12, fl - 4, '#ffd43b');
    });

    // Plataforma al fondo con la "Casi Nada" secuestrada por El Diablo!
    PixelArt.panel(ctx, 265, 188, 110, 66, '#240b1c', '#ff4d88');
    PixelArt.drawCasiNada(ctx, 320, 224, 2.0, this.timer * 6);
    PixelArt.text(ctx, '¡AYUDA!', 320, 176, 6, '#ffb3cc', 'center');

    // Tatami / Piso de pelea Street Fighter
    PixelArt.rect(ctx, 0, 254, this.W, 106, '#3c253b');
    PixelArt.rect(ctx, 0, 254, this.W, 6, '#f5b942');

    // Proyectiles
    this.projectiles.forEach((pr) => {
      PixelArt.rect(ctx, pr.x - 14, pr.y - 10, 28, 20, pr.color);
      PixelArt.rect(ctx, pr.x - 8, pr.y - 6, 16, 12, '#ffffff');
    });

    // Luchador 1: SERGIO MIRANDA MURRIETA
    const faceLeft = this.pX > this.bX;
    PixelArt.drawSergio(ctx, this.pX, this.pY - 12, 2.7, this.pState, this.timer * 10, faceLeft);

    // Luchador 2 (Jefe Final): EL DIABLO
    const bossFlip = this.bX > this.pX;
    PixelArt.drawElDiablo(ctx, this.bX, this.bY - 12, 2.7, this.bState, this.timer, bossFlip);

    // Chispas de impacto
    this.sparks.forEach((sp) => PixelArt.rect(ctx, sp.x, sp.y, 6, 6, sp.color));
    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));

    // ---------------- BARRAS DE VIDA CLÁSICAS STREET FIGHTER II ----------------
    // Barra Sergio (Izquierda)
    PixelArt.rect(ctx, 18, 14, 254, 20, '#ffffff');
    PixelArt.rect(ctx, 20, 16, 250, 16, '#800f2f');
    const sW = Math.round(250 * (this.pHp / 100));
    PixelArt.rect(ctx, 20 + (250 - sW), 16, sW, 16, '#ffd60a');
    PixelArt.text(ctx, 'SERGIO MIRANDA', 20, 38, 7, '#6be2ff');

    // Emblema K.O. y Reloj central
    PixelArt.panel(ctx, 282, 8, 76, 42, '#141024', '#f5b942');
    PixelArt.text(ctx, 'K.O.', 320, 14, 8, '#ff3b5c', 'center');
    PixelArt.text(ctx, `${Math.ceil(this.roundTime)}`, 320, 30, 10, '#ffd43b', 'center');

    // Barra EL DIABLO (Derecha)
    PixelArt.rect(ctx, 368, 14, 254, 20, '#ffffff');
    PixelArt.rect(ctx, 370, 16, 250, 16, '#800f2f');
    const bW = Math.round(250 * (this.bHp / 100));
    PixelArt.rect(ctx, 370, 16, bW, 16, '#ffd60a');
    PixelArt.text(ctx, 'EL DIABLO (ALTER EGO)', 620, 38, 7, '#ff4d6d', 'right');

    // Barra SUPER + Botón táctil directo CHICHA-DOUKEN abajo!
    const ready = this.pSuper >= 30;
    PixelArt.panel(ctx, 235, 316, 170, 38, ready ? '#3c096c' : '#1b1628', ready ? '#e0aaff' : '#594b82');
    PixelArt.rect(ctx, 241, 322, Math.round(158 * (this.pSuper / 100)), 26, ready ? '#7b2cbf' : '#32294d');
    PixelArt.text(ctx, ready ? '🔥 CHICHA-DOUKEN!' : `PODER ${Math.floor(this.pSuper)}%`, 320, 331, 7, '#ffffff', 'center');

    // Carteles épicos de inicio y K.O.!
    if (this.announceTimer > 0) {
      PixelArt.text(ctx, this.announceTimer > 0.65 ? 'ROUND FINAL' : '¡¡MECHA!!', 320, 125, 20, '#ffd43b', 'center');
    }
    if (this.koTimer > 0) {
      PixelArt.text(ctx, '¡¡K. O.!!', 320, 118, 28, '#ff3b5c', 'center');
    }

    ctx.restore();
  }
}

window.MotoStage = MotoStage;
window.PolloStage = PolloStage;
window.MakisStage = MakisStage;
window.FiguritasStage = FiguritasStage;
window.BotellaDiscordStage = BotellaDiscordStage;
window.SillasStage = SillasStage;
window.ConstruccionStage = ConstruccionStage;
window.ProfePieStage = ProfePieStage;
window.DiabloBossStage = DiabloBossStage;
