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
// ETAPA 2: POLLERÍA "EL GORDITO" (¡ALTA DIFICULTAD! CHORO LANZA COSAS + ESTAMINA + FINTA)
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
    this.introTimer = 1.8;

    this.lanes = [216, 262, 308];
    this.laneIndex = 1;
    this.sergioY = this.lanes[1];
    this.sergioX = 115;

    this.thiefLane = 1;
    this.thiefLaneTimer = 0.9;
    this.thiefThrowTimer = 1.6;
    this.thiefSprintTimer = 4.2;
    this.thiefSprinting = 0;
    this.feintUsed = false; // ¡La primera vez que lo alcanzas el choro te hace una finta y escapa!

    this.gapMeters = 12.0;
    this.traveledMeters = 0;
    this.thiefSpeed = 6.2;
    this.sergioSpeed = 6.8;
    this.mass = 90;

    // Estamina y temperatura del pollo
    this.stamina = 100;
    this.exhaustedTimer = 0;
    this.maxTime = 36;
    this.timeLeft = this.maxTime;

    this.timer = 0;
    this.scrollX = 0;
    this.animFrame = 0;
    this.tackleTimer = 0;
    this.stumbleTimer = 0;
    this.obstacles = [];
    this.items = [];
    this.spawnTimer = 0.62;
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

  onAction(canvasX, canvasY) {
    if (this.phase === 'intro' || this.phase === 'tackle') return;

    // En celular / táctil: si toca directamente un carril en el lado izquierdo/central de la pista, cambia a ese carril!
    if (typeof canvasY === 'number' && canvasY >= 195 && typeof canvasX === 'number' && canvasX < 460) {
      if (canvasY < 240) this.laneIndex = 0;
      else if (canvasY < 286) this.laneIndex = 1;
      else this.laneIndex = 2;
    }

    // Intento de TACLEADA cuando está cerca (< 2.4 m)
    if (this.gapMeters <= 2.4) {
      if (this.laneIndex !== this.thiefLane) {
        // ¡Falló la tacleada por no estar en el mismo carril del choro!
        window.audio.sfxBump();
        this.stumbleTimer = 0.65;
        this.gapMeters += 3.0;
        this.popups.push({
          x: this.sergioX + 40,
          y: this.sergioY - 46,
          text: '¡FALLASTE! ¡PONTE EN SU MISMO CARRIL!',
          color: '#ff4d6d',
          life: 1.0
        });
        return;
      }

      // Primera vez que lo tienes a tiro: ¡EL CHORO HACE UNA FINTA CALLEJERA!
      if (!this.feintUsed) {
        this.feintUsed = true;
        this.thiefLane = (this.thiefLane + 1 + Math.floor(Math.random() * 2)) % 3;
        this.gapMeters = 5.4;
        this.thiefSprinting = 1.6;
        window.audio.sfxAlert();
        this.popups.push({
          x: this.sergioX + 90,
          y: this.sergioY - 54,
          text: '¡CHORO: "¡OLEEE MACETA!" (ESQUIVÓ LA 1RA)!',
          color: '#ffd43b',
          life: 1.3
        });
        return;
      }

      // ¡TACLEADA DEFINITIVA DE 2880 JOULES!
      this.phase = 'tackle';
      this.tackleTimer = 1.35;
      this.shake = 9;
      window.audio.sfxTackle();
      this.popups.push({
        x: this.sergioX + 55,
        y: this.sergioY - 52,
        text: '¡¡TACLEADA DEMOLEDORA DE 2880 J!!',
        color: '#38e54d',
        life: 1.2
      });
      return;
    }

    // Sprint usando Aire/Estamina
    if (this.stumbleTimer <= 0 && this.exhaustedTimer <= 0) {
      this.stamina -= 13.5;
      if (this.stamina <= 0) {
        this.stamina = 0;
        this.exhaustedTimer = 1.25;
        window.audio.sfxBeatMiss();
        this.popups.push({
          x: this.sergioX,
          y: this.sergioY - 48,
          text: '¡TE QUEDASTE SIN AIRE! ¡COME AJÍ!',
          color: '#ff4d6d',
          life: 1.0
        });
      } else {
        this.sergioSpeed = Math.min(8.85, this.sergioSpeed + 0.56);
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
          bonusText: `¡Superaste la finta del choro y recuperaste tu Pollo a la Brasa caliente a 2880 Joules!`
        });
      }
      return;
    }

    const targetY = this.lanes[this.laneIndex];
    this.sergioY += (targetY - this.sergioY) * Math.min(1, dt * 16);

    // Recuperación pasiva de aire cuando no estás agotado
    if (this.exhaustedTimer > 0) {
      this.exhaustedTimer -= dt;
      this.stamina = Math.min(100, this.stamina + 34 * dt);
      this.sergioSpeed = 4.9;
    } else {
      this.stamina = Math.min(100, this.stamina + 16.5 * dt);
      if (this.stumbleTimer > 0) {
        this.stumbleTimer -= dt;
        this.sergioSpeed = 3.9;
      } else {
        const base = input.right ? 6.65 : 6.15;
        this.sergioSpeed += (base - this.sergioSpeed) * dt * 2.5;
      }
    }

    // IA agresiva del Choro: sprints repentinos y lanzamiento de obstáculos hacia atrás!
    this.thiefSprintTimer -= dt;
    if (this.thiefSprintTimer <= 0) {
      this.thiefSprintTimer = 4.6 + Math.random() * 2.2;
      this.thiefSprinting = 1.45;
      this.popups.push({
        x: 420,
        y: 168,
        text: '¡EL CHORO METE PIQUE (7.4 m/s)!',
        color: '#ff9f1c',
        life: 1.0
      });
    }
    if (this.thiefSprinting > 0) {
      this.thiefSprinting -= dt;
      this.thiefSpeed = 7.4;
    } else {
      this.thiefSpeed = 6.25;
    }

    this.traveledMeters += this.sergioSpeed * dt * 1.25;
    this.gapMeters -= (this.sergioSpeed - this.thiefSpeed) * dt * 1.2;
    this.gapMeters = Math.max(1.25, this.gapMeters);
    this.scrollX += this.sergioSpeed * 42 * dt;
    this.timeLeft -= dt;

    // El choro cambia de carril constantemente
    this.thiefLaneTimer -= dt;
    if (this.thiefLaneTimer <= 0) {
      this.thiefLaneTimer = 0.65 + Math.random() * 0.75;
      this.thiefLane = Math.floor(Math.random() * 3);
    }

    // ¡El choro arroja obstáculos directamente desde su posición!
    const thiefScreenX = Math.min(585, this.sergioX + 38 + this.gapMeters * 26);
    this.thiefThrowTimer -= dt;
    if (this.thiefThrowTimer <= 0 && thiefScreenX > 240) {
      this.thiefThrowTimer = 1.55 + Math.random() * 0.85;
      const thrownKinds = ['platano', 'silla', 'caja'];
      const kind = thrownKinds[Math.floor(Math.random() * thrownKinds.length)];
      this.obstacles.push({
        kind,
        x: thiefScreenX - 18,
        lane: this.thiefLane,
        y: this.lanes[this.thiefLane],
        extraSpeed: 35
      });
    }

    // Tráfico callejero adicional (mototaxis rápidas, perros, ají pollero)
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.54 + Math.random() * 0.36;
      const lane = Math.floor(Math.random() * 3);
      if (Math.random() < 0.32) {
        this.items.push({ x: this.W + 30, lane, y: this.lanes[lane] });
      } else {
        const kinds = ['perro', 'mototaxi', 'silla'];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        this.obstacles.push({
          kind,
          x: this.W + 40,
          lane,
          y: this.lanes[lane],
          extraSpeed: kind === 'mototaxi' ? 115 : (kind === 'perro' ? 60 : 0)
        });
      }
    }

    // Recoger Ají Pollero (recupera aire + velocidad máxima!)
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= this.sergioSpeed * 42 * dt;
      if (Math.abs(it.x - this.sergioX) < 26 && Math.abs(it.y - this.sergioY) < 20) {
        window.audio.sfxPickup();
        this.stamina = Math.min(100, this.stamina + 42);
        this.exhaustedTimer = 0;
        this.sergioSpeed = 8.95;
        this.gapMeters = Math.max(1.25, this.gapMeters - 0.9);
        this.popups.push({ x: this.sergioX, y: this.sergioY - 45, text: '¡AJÍ PICANTE! +AIRE +TURBO', color: '#ffd43b', life: 0.75 });
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -40) this.items.splice(i, 1);
    }

    // Colisión con obstáculos
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      ob.x -= (this.sergioSpeed * 42 + (ob.extraSpeed || 0)) * dt;

      const hitW = ob.kind === 'mototaxi' ? 32 : 23;
      if (this.stumbleTimer <= 0 && Math.abs(ob.x - this.sergioX) < hitW && Math.abs(ob.y - this.sergioY) < 18) {
        window.audio.sfxBump();
        this.shake = 7;
        this.stumbleTimer = 0.85;
        this.gapMeters += ob.kind === 'mototaxi' ? 2.8 : 2.1;

        if (ob.kind === 'platano') {
          // ¡Cáscara de plátano te hace resbalar a otro carril!
          this.laneIndex = (this.laneIndex + 1) % 3;
          this.popups.push({ x: this.sergioX, y: this.sergioY - 45, text: '¡RESBALÓN CON PLÁTANO!', color: '#ffd43b', life: 0.85 });
        } else {
          this.popups.push({ x: this.sergioX, y: this.sergioY - 45, text: '¡IMPACTO! ¡SE ESCAPA EL CHORO!', color: '#ff4d6d', life: 0.85 });
        }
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

    if (this.gapMeters > 21 || this.timeLeft <= 0) {
      this.game.triggerGameOver(
        this.timeLeft <= 0 ? '¡EL POLLO Y LAS PAPAS SE HELARON!' : '¡EL CHORO SE PERDIÓ EN LA ESQUINA CON TU CENA!',
        'Cuida tus 5 rayos de AIRE, recoge sobres de AJÍ, esquiva lo que arroja el choro y ponte en SU MISMO CARRIL para taclearlo.'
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

    // Vereda y pista de 3 carriles
    PixelArt.rect(ctx, 0, 184, this.W, 20, '#b5b8c2');
    PixelArt.rect(ctx, 0, 204, this.W, 134, '#434652');
    PixelArt.rect(ctx, 0, 338, this.W, 22, '#262830');

    for (let i = 0; i < 10; i++) {
      const lx = (i * 80) - (this.scrollX % 80);
      PixelArt.rect(ctx, lx, 240, 40, 3, '#a5aab8');
      PixelArt.rect(ctx, lx + 18, 286, 40, 3, '#a5aab8');
    }

    // Sobres de Ají Pollero
    this.items.forEach((it) => {
      PixelArt.rect(ctx, it.x - 8, it.y - 10, 16, 18, '#ffd43b');
      PixelArt.rect(ctx, it.x - 5, it.y - 7, 10, 12, '#ff5400');
      PixelArt.text(ctx, 'AJÍ', it.x, it.y - 20, 6, '#ffd43b', 'center');
    });

    // Obstáculos callejeros y proyectiles del choro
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
      PixelArt.panel(ctx, 105, 96, 430, 64, '#2b0d16', '#ffd43b');
      PixelArt.text(ctx, '¡EL CHORO SE LLEVA TU POLLO Y TIRA COSAS!', 320, 108, 8, '#ffd43b', 'center');
      PixelArt.text(ctx, `Reaccionando en ${this.introTimer.toFixed(1)}s... ¡Prepárate para correr!`, 320, 130, 7, '#ffffff', 'center');
    }

    if (this.phase === 'chase' && this.gapMeters <= 2.4) {
      const aligned = this.laneIndex === this.thiefLane;
      PixelArt.panel(ctx, 135, 136, 370, 38, aligned ? '#143d1f' : '#3d141c', aligned ? '#38e54d' : '#ff4d6d');
      PixelArt.text(
        ctx,
        aligned ? '¡¡MISMO CARRIL: PULSA ACCIÓN PARA TACLEAR!!' : '¡PONTE EN EL CARRIL DEL CHORO PARA TACLEAR!',
        320,
        150,
        7,
        aligned ? '#baffc4' : '#ffd43b',
        'center'
      );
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
// ETAPA 4: CONSTRUCCIÓN EN TERRENO DE SUEGROS + PERRO + CEMENTO + PROFE GARDIN
// ------------------------------------------------------------
class ConstruccionStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 110;
    this.sergioY = 320;
    // Ahora puede cargar 'none' | 'bricks' | 'cement'
    this.carrying = 'none';
    this.animFrame = 0;
    this.timer = 0;

    // 6 muros del plano de 90 m²: alternan requerimiento de LADRILLOS y MEZCLA DE CEMENTO conforme suben!
    this.walls = [
      { x: 255, y: 178, w: 72, h: 16, progress: 0, need: 'bricks' },
      { x: 335, y: 178, w: 72, h: 16, progress: 0, need: 'cement' },
      { x: 255, y: 196, w: 16, h: 68, progress: 0, need: 'bricks' },
      { x: 391, y: 196, w: 16, h: 68, progress: 0, need: 'cement' },
      { x: 322, y: 204, w: 16, h: 58, progress: 0, need: 'bricks' },
      { x: 255, y: 266, w: 152, h: 16, progress: 0, need: 'bricks' }
    ];

    // Suegros mucho más atentos!
    this.suegroState = 'calm';
    this.stateTimer = 2.4;
    this.scanAngle1 = 0.48;
    this.scanAngle2 = 0.68;

    // Perro guardián patrullando el terreno!
    this.dog = { x: 240, y: 240, vx: 64, vy: 28, barkCooldown: 0 };

    // Easter Egg: "Casi Nada" besándose con el PROFE GARDIN
    this.easterEggFound = false;
    this.easterEggPopupTimer = 0;
    this.chichaSplashOnProfe = false;

    this.mouseTarget = null;
    this.popups = [];
  }

  getTotalProgress() {
    const sum = this.walls.reduce((acc, w) => acc + w.progress, 0);
    return sum / (this.walls.length * 100);
  }

  onAction(canvasX, canvasY) {
    // Globo de chicha cómico a los zapatos del Profe Gardin
    if (this.easterEggFound && !this.chichaSplashOnProfe) {
      const distProfe = Math.hypot(this.sergioX - 555, this.sergioY - 122);
      if (distProfe < 95) {
        this.chichaSplashOnProfe = true;
        window.audio.sfxSplat();
        this.popups.push({
          x: 530,
          y: 76,
          text: '¡CHICHA MORADA A LOS ZAPATOS DEL PROFE GARDIN!',
          color: '#e066ff',
          life: 1.9
        });
      }
    }

    this.tryBuildNearest(26);

    if (typeof canvasX === 'number' && typeof canvasY === 'number') {
      this.mouseTarget = { x: canvasX, y: canvasY };
    }
  }

  tryBuildNearest(amount) {
    for (const w of this.walls) {
      const cx = w.x + w.w / 2;
      const cy = w.y + w.h / 2;
      if (w.progress < 100 && Math.hypot(this.sergioX - cx, this.sergioY - cy) < 46) {
        if (this.carrying !== w.need) {
          const reqLabel = w.need === 'bricks' ? '¡ESTE MURO PIDE LADRILLOS!' : '¡ESTE MURO PIDE CEMENTO!';
          this.popups.push({
            x: cx,
            y: cy - 26,
            text: reqLabel,
            color: '#ffd43b',
            life: 0.85
          });
          return;
        }

        w.progress = Math.min(100, w.progress + amount);
        window.audio.sfxBrick();
        // Al avanzar 50% o 100% consume la carga y pide el otro material!
        if (w.progress >= 100) {
          this.carrying = 'none';
          this.popups.push({ x: cx, y: cy - 22, text: '¡MURO TERMINADO!', color: '#38e54d', life: 0.9 });
        } else if (w.progress >= 50 && amount >= 20) {
          this.carrying = 'none';
          w.need = w.need === 'bricks' ? 'cement' : 'bricks';
          this.popups.push({
            x: cx,
            y: cy - 22,
            text: w.need === 'cement' ? '¡AHORA TRAE CEMENTO!' : '¡AHORA TRAE LADRILLOS!',
            color: '#6be2ff',
            life: 0.9
          });
        }
        return;
      }
    }
  }

  isSergioHidden() {
    if (this.sergioY > 304) return true;
    if (this.sergioX > 485 && this.sergioY < 175) return true;
    if (Math.hypot(this.sergioX - 462, this.sergioY - 252) < 30) return true;
    for (const w of this.walls) {
      if (w.progress >= 100) {
        if (
          this.sergioX >= w.x - 6 &&
          this.sergioX <= w.x + w.w + 6 &&
          this.sergioY >= w.y + 4 &&
          this.sergioY <= w.y + w.h + 18
        ) {
          return true;
        }
      }
    }
    return false;
  }

  isInVisionCone(sx, sy, angle) {
    const dx = this.sergioX - sx;
    const dy = this.sergioY - sy;
    const dist = Math.hypot(dx, dy);
    if (dist > 195) return false;
    const a = Math.atan2(dy, dx);
    let diff = a - angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) < 0.45;
  }

  update(dt, input) {
    this.timer += dt;
    if (this.easterEggPopupTimer > 0) this.easterEggPopupTimer -= dt;
    if (this.dog.barkCooldown > 0) this.dog.barkCooldown -= dt;

    // Cargar ladrillos o cemento pesa ("Maceta" camina un 16% más lento cargado)
    const speed = this.carrying === 'none' ? 142 : 118;

    let vx = 0;
    let vy = 0;
    if (input.left) vx -= 1;
    if (input.right) vx += 1;
    if (input.up) vy -= 1;
    if (input.down) vy += 1;

    if (vx !== 0 || vy !== 0) {
      this.mouseTarget = null;
      const len = Math.hypot(vx, vy);
      this.sergioX += (vx / len) * speed * dt;
      this.sergioY += (vy / len) * speed * dt;
      this.animFrame += dt * 10;
    } else if (this.mouseTarget) {
      const dx = this.mouseTarget.x - this.sergioX;
      const dy = this.mouseTarget.y - this.sergioY;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        this.sergioX += (dx / d) * speed * dt;
        this.sergioY += (dy / d) * speed * dt;
        this.animFrame += dt * 10;
      } else {
        this.mouseTarget = null;
      }
    }

    this.sergioX = Math.max(28, Math.min(this.W - 28, this.sergioX));
    this.sergioY = Math.max(76, Math.min(this.H - 22, this.sergioY));

    // Estación 1: Tarima de LADRILLOS (abajo izquierda)
    if (this.carrying !== 'bricks' && Math.hypot(this.sergioX - 86, this.sergioY - 324) < 34) {
      this.carrying = 'bricks';
      window.audio.sfxPickup();
      this.popups.push({ x: 86, y: 286, text: '¡LADRILLOS LISTOS!', color: '#ff9f1c', life: 0.75 });
    }

    // Estación 2: Mezcladora de CEMENTO (abajo centro)
    if (this.carrying !== 'cement' && Math.hypot(this.sergioX - 210, this.sergioY - 324) < 34) {
      this.carrying = 'cement';
      window.audio.sfxPickup();
      this.popups.push({ x: 210, y: 286, text: '¡BALDE DE CEMENTO LISTO!', color: '#6be2ff', life: 0.75 });
    }

    // Patrulla del perro guardián de los suegros!
    this.dog.x += this.dog.vx * dt;
    this.dog.y += this.dog.vy * dt;
    if (this.dog.x < 195 || this.dog.x > 425) this.dog.vx *= -1;
    if (this.dog.y < 172 || this.dog.y > 286) this.dog.vy *= -1;

    if (
      !this.isSergioHidden() &&
      this.dog.barkCooldown <= 0 &&
      Math.hypot(this.sergioX - this.dog.x, this.sergioY - this.dog.y) < 42
    ) {
      this.dog.barkCooldown = 2.6;
      this.suegroState = 'watch';
      this.stateTimer = 2.6;
      this.scanAngle1 = Math.atan2(this.sergioY - 138, this.sergioX - 165);
      this.scanAngle2 = Math.atan2(this.sergioY - 132, this.sergioX - 222);
      window.audio.sfxAlert();
      this.popups.push({
        x: this.dog.x,
        y: this.dog.y - 34,
        text: '¡EL PERRO DESPERTÓ A LOS SUEGROS!',
        color: '#ff3b5c',
        life: 1.1
      });
    }

    // Descubrir el EASTER EGG del PROFE GARDIN (arriba derecha)
    if (!this.easterEggFound && this.sergioX > 495 && this.sergioY < 168) {
      this.easterEggFound = true;
      this.game.easterEggUnlocked = true;
      this.easterEggPopupTimer = 4.8;
      window.audio.sfxHeartbreak();
      this.popups.push({
        x: 460,
        y: 80,
        text: '¡¡DESCUBRISTE A TU CASI NADA CON EL PROFE GARDIN!!',
        color: '#ff4d88',
        life: 2.5
      });
    }

    if (this.easterEggFound && Math.hypot(this.sergioX - 555, this.sergioY - 324) < 36) {
      this.game.completeStage(4, {
        easterEggEnding: true,
        bonusText: '¡Descubriste al Profe Gardin en pleno beso, le manchaste los zapatos de chicha y salvaste tus $40,500 USD para TU PROPIO LOTE!'
      });
      return;
    }

    // Vigilancia más rápida e implacable de los Suegros
    this.stateTimer -= dt;
    if (this.suegroState === 'calm' && this.stateTimer <= 0) {
      this.suegroState = 'warn';
      this.stateTimer = 1.15; // Menos tiempo de aviso = más reflejos!
      this.scanAngle1 = 0.30 + Math.random() * 0.50;
      this.scanAngle2 = 0.42 + Math.random() * 0.50;
      window.audio.sfxSelect();
    } else if (this.suegroState === 'warn' && this.stateTimer <= 0) {
      this.suegroState = 'watch';
      this.stateTimer = 2.6;
      window.audio.sfxAlert();
    } else if (this.suegroState === 'watch') {
      this.scanAngle1 += Math.sin(this.timer * 3.8) * 0.52 * dt;
      this.scanAngle2 -= Math.cos(this.timer * 3.8) * 0.52 * dt;

      if (!this.isSergioHidden()) {
        const caught1 = this.isInVisionCone(165, 138, this.scanAngle1);
        const caught2 = this.isInVisionCone(222, 132, this.scanAngle2);
        if (caught1 || caught2) {
          const invested = Math.round(this.getTotalProgress() * 40500);
          this.game.triggerGameOver(
            '¡LOS SUEGROS TE ATRAPARON EN SU TERRENO!',
            `Te botaron y expropiaron tus $${invested.toLocaleString()} USD invertidos (Dignidad: 0%). ¡Cuidado con el perro y escóndete apenas salga [?]!`
          );
          return;
        }
      }

      if (this.stateTimer <= 0) {
        this.suegroState = 'calm';
        this.stateTimer = 2.0 + Math.random() * 1.1;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 22 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.getTotalProgress() >= 1.0) {
      this.game.completeStage(4, {
        easterEggEnding: this.easterEggFound,
        bonusText: this.easterEggFound
          ? '¡Levantaste los 90 m² Y descubriste al Profe Gardin reclamando tu dignidad!'
          : '¡Construiste los 90 m² ($40,500 USD) sin ser visto! (Pista: detrás de los arbustos arriba a la derecha se esconde el Profe Gardin...)'
      });
    }
  }

  render(ctx) {
    PixelArt.rect(ctx, 0, 54, this.W, 250, '#588157');

    // Casa de los Suegros
    PixelArt.rect(ctx, 24, 72, 108, 72, '#d5bdaf');
    PixelArt.rect(ctx, 18, 62, 120, 16, '#7f5539');
    PixelArt.rect(ctx, 42, 102, 24, 42, '#6c584c');
    PixelArt.rect(ctx, 82, 96, 28, 22, '#a8dadc');

    for (let fx = 140; fx < 450; fx += 18) {
      PixelArt.rect(ctx, fx, 156, 14, 3, '#ced4da');
      PixelArt.rect(ctx, fx + 4, 148, 3, 14, '#adb5bd');
    }

    // Terreno 200 m²
    PixelArt.rect(ctx, 215, 166, 230, 134, '#b08968');
    PixelArt.rect(ctx, 223, 172, 214, 122, '#ddb892');
    PixelArt.text(ctx, 'TERRENO SUEGROS (200m² - 17m)', 330, 290, 6, '#3d2612', 'center', null);

    // Arbusto escondite
    PixelArt.rect(ctx, 442, 232, 42, 38, '#2d6a4f');
    PixelArt.rect(ctx, 448, 226, 30, 12, '#40916c');
    PixelArt.text(ctx, 'ESCONDER', 463, 273, 5, '#b7e4c7', 'center');

    // EASTER EGG OCULTO: "Casi Nada" + PROFE GARDIN
    PixelArt.rect(ctx, 488, 68, 140, 105, '#344e41');
    PixelArt.drawEasterEggCouple(ctx, 558, 120, this.easterEggFound, this.timer);
    if (this.chichaSplashOnProfe) {
      PixelArt.rect(ctx, 556, 132, 26, 10, '#9c27b0');
    }
    if (!this.easterEggFound) {
      PixelArt.rect(ctx, 482, 120, 146, 52, '#1b4332');
      PixelArt.rect(ctx, 490, 112, 130, 16, '#2d6a4f');
      PixelArt.text(ctx, '¿ruidos raros?', 555, 155, 6, '#ffb3cc', 'center');
    }

    // Vereda Segura + DOS ESTACIONES DE MATERIALES (Ladrillos + Cemento)
    PixelArt.rect(ctx, 0, 304, this.W, 56, '#495057');
    PixelArt.rect(ctx, 0, 304, this.W, 5, '#adb5bd');

    // 1. Tarima de Ladrillos
    PixelArt.panel(ctx, 36, 308, 100, 44, '#3b1d11', '#ff9f1c');
    PixelArt.rect(ctx, 50, 315, 28, 13, '#bc4728');
    PixelArt.rect(ctx, 84, 315, 28, 13, '#d45a38');
    PixelArt.text(ctx, '1.LADRILLOS', 86, 335, 6, '#ffd43b', 'center');

    // 2. Mezcladora / Baldes de Cemento
    PixelArt.panel(ctx, 154, 308, 112, 44, '#1b263b', '#6be2ff');
    PixelArt.rect(ctx, 184, 314, 22, 15, '#8d99ae');
    PixelArt.rect(ctx, 214, 314, 22, 15, '#adb5bd');
    PixelArt.text(ctx, '2.CEMENTO', 210, 335, 6, '#a5d8ff', 'center');

    PixelArt.text(ctx, 'CALLE SEGURA', 368, 326, 6, '#ced4da', 'center');

    if (this.easterEggFound) {
      PixelArt.panel(ctx, 476, 307, 154, 46, '#143622', '#38e54d');
      PixelArt.text(ctx, 'OPCIÓN E: HUIR', 553, 315, 7, '#38e54d', 'center');
      PixelArt.text(ctx, 'CON MIS $40,500', 553, 330, 7, '#ffffff', 'center');
    }

    // Muros del plano con icono de qué material piden (ladrillo naranja o cemento gris!)
    this.walls.forEach((w) => {
      PixelArt.rect(ctx, w.x, w.y, w.w, w.h, 'rgba(56, 130, 246, 0.38)');
      if (w.progress > 0) {
        const fillW = w.w >= w.h ? Math.floor((w.progress / 100) * w.w) : w.w;
        const fillH = w.h > w.w ? Math.floor((w.progress / 100) * w.h) : w.h;
        PixelArt.rect(ctx, w.x, w.y, fillW, fillH, '#b84a27');
        PixelArt.rect(ctx, w.x + 2, w.y + 2, Math.max(0, fillW - 4), Math.max(0, fillH - 4), '#d45d37');
      }
      if (w.progress < 100) {
        const ix = Math.round(w.x + w.w / 2 - 5);
        const iy = Math.round(w.y + w.h / 2 - 5);
        PixelArt.rect(ctx, ix - 1, iy - 1, 12, 10, '#000000');
        PixelArt.rect(ctx, ix, iy, 10, 8, w.need === 'bricks' ? '#ff7b00' : '#8ecae6');
      }
    });

    // Perro Guardián
    PixelArt.drawGuardDog(ctx, this.dog.x, this.dog.y, this.timer * 8, this.dog.vx < 0, this.dog.barkCooldown > 1.6);

    // Suegros y conos de visión
    PixelArt.drawSuegro(ctx, 168, 132, true, this.suegroState, this.scanAngle1);
    PixelArt.drawSuegro(ctx, 222, 126, false, this.suegroState, this.scanAngle2);
    PixelArt.text(ctx, 'SUEGROS', 195, 96, 6, '#ffd43b', 'center');

    // Sergio
    const hidden = this.isSergioHidden();
    const sergioState = this.carrying !== 'none' ? this.carrying : (hidden ? 'blueprint' : 'walk');
    PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 1.7, sergioState, this.animFrame);
    if (hidden) {
      PixelArt.text(ctx, 'OCULTO', this.sergioX, this.sergioY - 38, 6, '#38e54d', 'center');
    }

    if (this.easterEggPopupTimer > 0) {
      PixelArt.panel(ctx, 92, 68, 456, 62, '#2d081a', '#ff4d88');
      PixelArt.text(ctx, '¡EASTER EGG: EL PROFE GARDIN Y TU "CASI NADA"!', 320, 79, 8, '#ffd43b', 'center');
      PixelArt.text(ctx, '¡Toca ACCIÓN cerca a él para mancharlo de chicha', 320, 96, 6, '#ffffff', 'center');
      PixelArt.text(ctx, 'o escapa abajo a la derecha (OPCIÓN E) con tu dinero!', 320, 110, 6, '#38e54d', 'center');
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 6, p.color, 'center'));

    // ---------------- HUD GRÁFICO: PLANO PIXEL-ART + FAJOS DE DÓLARES ----------------
    const totalProg = this.getTotalProgress();
    const usdLeft = Math.round((1 - totalProg) * 40500);

    PixelArt.panel(ctx, 8, 4, 624, 48, '#141024', '#f5b942');
    // Mini ícono de casa construyéndose ladrillo a ladrillo
    PixelArt.rect(ctx, 20, 14, 34, 28, '#2b2345');
    const houseH = Math.round(totalProg * 26);
    PixelArt.rect(ctx, 22, 40 - houseH, 30, houseH, '#d45d37');
    PixelArt.text(ctx, `${Math.floor(totalProg * 100)}%`, 64, 22, 9, '#ffd43b');

    // Fajos gráficos de billetes verdes ($40,500 USD) que se van gastando en terreno ajeno!
    PixelArt.text(ctx, 'AHORROS:', 126, 13, 6, '#baffc4');
    const stacks = Math.ceil((1 - totalProg) * 5);
    for (let s = 0; s < 5; s++) {
      PixelArt.rect(ctx, 126 + s * 18, 25, 14, 16, s < stacks ? '#2b9348' : '#262338');
      if (s < stacks) PixelArt.rect(ctx, 131 + s * 18, 25, 4, 16, '#b7e4c7');
    }
    PixelArt.text(ctx, `$${usdLeft.toLocaleString()}`, 224, 28, 8, '#38e54d');

    PixelArt.text(
      ctx,
      this.suegroState === 'watch' ? '¡¡SUEGROS MIRANDO!!' : (this.suegroState === 'warn' ? '¡ALERTA [?] ESCONDERSE!' : 'VIGILA AL PERRO Y [?]'),
      475,
      22,
      7,
      this.suegroState === 'watch' ? '#ff3b5c' : (this.suegroState === 'warn' ? '#ffd43b' : '#a5d8ff'),
      'center'
    );
  }
}

window.MotoStage = MotoStage;
window.PolloStage = PolloStage;
window.MakisStage = MakisStage;
window.ConstruccionStage = ConstruccionStage;
