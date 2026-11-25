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
      this.game.completeStage(7, {
        easterEggEnding: true,
        bonusText: '¡Descubriste al Profe Gardin en pleno beso y salvaste tus $40,500 USD! ¡Ahora toca el duelo final contra él!'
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
      this.game.completeStage(7, {
        easterEggEnding: this.easterEggFound,
        bonusText: this.easterEggFound
          ? '¡Levantaste los 90 m² Y descubriste al Profe Gardin! ¡Prepárate para el duelo final!'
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
// ETAPA 5: PATEAR LA BOTELLA DE VIDRIO DE TRAGO + PEDIR S/ 20 EN DISCORD POR YAPE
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

    this.solesCollected = 0;
    this.targetSoles = 20;
    this.timeLeft = 40;
    this.channels = ['🔊 General', '🔊 Dota-Rank', '🔊 Valorant', '🔊 Trasnoche'];
    this.selectedChannel = 0;
    this.mutedPenalty = 0;

    this.contacts = [];
    this.spawnContacts();

    this.yapePopup = null;
    this.timer = 0;
    this.popups = [];
    this.shake = 0;
  }

  spawnContacts() {
    const names = ['CausaKevin', 'ElRicoPe', 'CholoPro', 'AdminTóxico', 'GorditoGG', 'MisioLuis'];
    this.contacts = [0, 1, 2].map((slot) => this.makeContact(slot, names[(slot + Math.floor(Math.random() * 6)) % names.length]));
  }

  makeContact(slot, name) {
    const isAdminTrap = Math.random() < 0.24;
    return {
      slot,
      name: isAdminTrap ? 'MOD-SERVER' : name,
      isTrap: isAdminTrap,
      progress: 0,
      life: 2.2 + Math.random() * 1.6,
      online: true
    };
  }

  onKeyTap(code) {
    if (this.phase !== 'discord') return;
    if (code === 'ArrowUp' || code === 'KeyW') {
      this.selectedChannel = (this.selectedChannel + 3) % 4;
      this.spawnContacts();
      window.audio.sfxSelect();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.selectedChannel = (this.selectedChannel + 1) % 4;
      this.spawnContacts();
      window.audio.sfxSelect();
    }
  }

  onAction(cx, cy) {
    if (this.phase === 'kick') {
      this.kickAnim = 0.35;
      if (Math.abs(this.aimPos - 0.5) <= 0.14) {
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
        this.transitionTimer = 2.6;
      } else {
        window.audio.sfxBeatMiss();
        this.popups.push({
          x: 245,
          y: 175,
          text: '¡PATADA AL AIRE! ¡APUNTA AL VERDE!',
          color: '#ffd43b',
          life: 0.75
        });
      }
      return;
    }

    if (this.phase === 'shatter_msg') return;

    if (this.mutedPenalty > 0) {
      window.audio.sfxBeatMiss();
      return;
    }

    if (typeof cx === 'number' && typeof cy === 'number' && cx < 185 && cy > 72 && cy < 290) {
      const idx = Math.min(3, Math.max(0, Math.floor((cy - 82) / 46)));
      this.selectedChannel = idx;
      this.spawnContacts();
      window.audio.sfxSelect();
      return;
    }

    let target = null;
    if (typeof cx === 'number' && typeof cy === 'number' && cx >= 195) {
      const slotClicked = Math.floor((cx - 198) / 142);
      target = this.contacts.find((c) => c.slot === slotClicked && c.online);
    }
    if (!target) {
      target = this.contacts.find((c) => c.online && !c.isTrap) || this.contacts.find((c) => c.online);
    }

    if (!target) {
      this.popups.push({ x: 400, y: 265, text: '¡TODOS SE MUTEAN! ¡CAMBIA DE CANAL!', color: '#ff4d6d', life: 0.75 });
      return;
    }

    if (target.isTrap) {
      this.mutedPenalty = 2.0;
      this.shake = 7;
      window.audio.sfxAlert();
      this.popups.push({
        x: 410,
        y: 130,
        text: '¡EL MOD TE SILENCIÓ 2s POR MENDIGAR!',
        color: '#ff3b5c',
        life: 1.2
      });
      return;
    }

    target.progress += 36;
    window.audio.sfxPocketPush();
    if (target.progress >= 100) {
      target.online = false;
      const yapeAmount = 5;
      this.solesCollected = Math.min(this.targetSoles, this.solesCollected + yapeAmount);
      this.yapePopup = { amount: yapeAmount, sender: target.name, timer: 1.5 };
      window.audio.sfxYape();

      if (this.solesCollected >= this.targetSoles) {
        setTimeout(() => {
          if (this.game.state === 'playing') {
            this.game.completeStage(5, {
              bonusText: '¡Rompiste la botella de un patadón pero lograste recolectar los S/ 20.00 por Yape en Discord!'
            });
          }
        }, 900);
      }
    }
  }

  update(dt) {
    this.timer += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);
    if (this.kickAnim > 0) this.kickAnim -= dt;

    if (this.phase === 'kick') {
      this.aimPos += this.aimDir * 1.95 * dt;
      if (this.aimPos >= 1) { this.aimPos = 1; this.aimDir = -1; }
      if (this.aimPos <= 0) { this.aimPos = 0; this.aimDir = 1; }
      this.bottleX += this.bottleDir * 55 * dt;
      if (this.bottleX > 465 || this.bottleX < 390) this.bottleDir *= -1;
    } else if (this.phase === 'shatter_msg') {
      this.glassShards.forEach((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 420 * dt;
      });
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0) {
        this.phase = 'discord';
      }
    } else if (this.phase === 'discord') {
      this.timeLeft -= dt;
      if (this.mutedPenalty > 0) this.mutedPenalty -= dt;
      if (this.yapePopup) {
        this.yapePopup.timer -= dt;
        if (this.yapePopup.timer <= 0) this.yapePopup = null;
      }

      const names = ['CausaKevin', 'ElRicoPe', 'CholoPro', 'GorditoGG', 'Juancho23', 'PieroDota'];
      this.contacts.forEach((c, idx) => {
        c.life -= dt;
        if (c.life <= 0) {
          if (c.online && !c.isTrap && Math.random() < 0.4) {
            window.audio.sfxDiscordLeave();
          }
          this.contacts[idx] = this.makeContact(idx, names[Math.floor(Math.random() * names.length)]);
        }
      });

      if (this.timeLeft <= 0 && this.solesCollected < this.targetSoles) {
        this.game.triggerGameOver(
          `¡SOLO JUNTASTE S/ ${this.solesCollected} DE S/ 20 Y TU AMIGO TE COBRÓ LA BOTELLA!`,
          'Toca rápido sobre los amigos con aro VERDE en Discord, evita al MOD ROJO y cambia de canal de voz si se desconectan.'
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

      PixelArt.panel(ctx, 90, 14, 460, 44, '#24153d', '#f5b942');
      PixelArt.text(ctx, 'PARTE 1: ¡PATÉALE LA BOTELLA DE TRAGO A TU AMIGO!', 320, 28, 8, '#ffd43b', 'center');

      PixelArt.rect(ctx, 488, 206, 26, 40, '#e63946');
      PixelArt.rect(ctx, 492, 186, 18, 20, '#d99b72');
      PixelArt.rect(ctx, 490, 181, 22, 6, '#141418');
      PixelArt.rect(ctx, 490, 246, 22, 24, '#1d3557');
      PixelArt.text(ctx, '"¡MI TRAGO FINO DE S/20!"', 495, 166, 6, '#a5d8ff', 'center');

      PixelArt.rect(ctx, this.bottleX - 24, 248, 48, 24, '#bc6c25');
      if (this.phase === 'kick') {
        PixelArt.drawGlassBottle(ctx, this.bottleX, 234, 2.4);
      } else {
        this.glassShards.forEach((s) => PixelArt.rect(ctx, s.x, s.y, 6, 6, s.col));
      }

      const sergioKickX = this.kickAnim > 0 ? this.bottleX - 42 : 240;
      PixelArt.drawSergio(ctx, sergioKickX, 240, 2.5, this.kickAnim > 0 ? 'tackle' : 'run', this.timer * 8);

      if (this.phase === 'kick') {
        PixelArt.panel(ctx, 165, 86, 310, 52, '#141024', '#38e54d');
        PixelArt.text(ctx, 'PRECISIÓN DEL PATADÓN:', 320, 95, 7, '#ffffff', 'center');
        PixelArt.rect(ctx, 185, 112, 270, 14, '#2b2347');
        PixelArt.rect(ctx, 185 + 270 * 0.36, 110, 270 * 0.28, 18, '#38e54d');
        PixelArt.rect(ctx, 185 + this.aimPos * 264, 107, 6, 24, '#ffffff');
      } else {
        PixelArt.panel(ctx, 95, 86, 450, 74, '#3d0814', '#ff3b5c');
        PixelArt.text(ctx, '¡¡CRASH!! ¡ROMPISTE LA BOTELLA DE VIDRIO!', 320, 98, 9, '#ffd43b', 'center');
        PixelArt.text(ctx, 'TU PATA: "¡OE SERGIO PÁGAME MIS 20 SOLES YA!"', 320, 120, 7, '#ffffff', 'center');
        PixelArt.text(ctx, 'Entrando a DISCORD a pedir YAPE de emergencia...', 320, 140, 7, '#00f5d4', 'center');
      }
    } else {
      PixelArt.rect(ctx, 0, 0, this.W, this.H, '#1e1f22');
      PixelArt.rect(ctx, 0, 52, 182, this.H - 52, '#2b2d31');
      PixelArt.rect(ctx, 182, 52, this.W - 182, this.H - 52, '#313338');

      PixelArt.panel(ctx, 6, 4, 628, 44, '#4a154b', '#00f5d4');
      PixelArt.text(ctx, 'DISCORD + YAPE:', 18, 18, 8, '#00f5d4');
      PixelArt.text(ctx, `S/ ${this.solesCollected.toFixed(2)} / S/ 20.00`, 166, 16, 10, '#ffffff');
      PixelArt.text(ctx, `FURIA AMIGO: ${Math.ceil(this.timeLeft)}s`, 452, 18, 8, this.timeLeft < 10 ? '#ff3b5c' : '#ffd43b');

      PixelArt.text(ctx, 'CANALES DE VOZ', 16, 62, 7, '#949ba4', 'left', null);
      this.channels.forEach((ch, idx) => {
        const active = idx === this.selectedChannel;
        const cy = 82 + idx * 46;
        PixelArt.rect(ctx, 10, cy, 162, 38, active ? '#404249' : '#232428');
        if (active) PixelArt.rect(ctx, 10, cy, 4, 38, '#5865f2');
        PixelArt.text(ctx, ch, 22, cy + 14, 7, active ? '#ffffff' : '#949ba4', 'left', null);
      });
      PixelArt.text(ctx, '[W/S o TOCA CANAL]', 91, 276, 6, '#ffd43b', 'center');

      this.contacts.forEach((c, idx) => {
        const cardX = 198 + idx * 142;
        const cardY = 82;
        const borderCol = !c.online ? '#4e5058' : (c.isTrap ? '#ff3b5c' : '#23a55a');

        PixelArt.panel(ctx, cardX, cardY, 132, 168, '#111214', borderCol);
        PixelArt.rect(ctx, cardX + 38, cardY + 18, 56, 56, borderCol);
        PixelArt.rect(ctx, cardX + 42, cardY + 22, 48, 48, c.isTrap ? '#590d22' : '#5865f2');
        PixelArt.rect(ctx, cardX + 54, cardY + 34, 24, 22, '#e0ac8b');
        PixelArt.rect(ctx, cardX + 58, cardY + 40, 5, 5, '#111');
        PixelArt.rect(ctx, cardX + 69, cardY + 40, 5, 5, '#111');

        PixelArt.text(ctx, c.name, cardX + 66, cardY + 84, 7, '#ffffff', 'center');

        if (!c.online) {
          PixelArt.text(ctx, '¡TE YAPEÓ S/5!', cardX + 66, cardY + 114, 6, '#00f5d4', 'center');
        } else if (c.isTrap) {
          PixelArt.text(ctx, '🚫 NO PEDIR', cardX + 66, cardY + 108, 6, '#ff4d6d', 'center');
          PixelArt.text(ctx, '(TE MUTEA)', cardX + 66, cardY + 124, 6, '#ff4d6d', 'center');
        } else {
          PixelArt.text(ctx, '¡TOCA RÁPIDO!', cardX + 66, cardY + 104, 6, '#38e54d', 'center');
          PixelArt.rect(ctx, cardX + 16, cardY + 122, 100, 12, '#2b2d31');
          PixelArt.rect(ctx, cardX + 16, cardY + 122, Math.round(c.progress), 12, '#9b5de5');
          PixelArt.text(ctx, `Se va en ${c.life.toFixed(1)}s`, cardX + 66, cardY + 142, 6, '#adb5bd', 'center', null);
        }
      });

      PixelArt.rect(ctx, 198, 266, 424, 78, '#232428');
      PixelArt.drawSergio(ctx, 226, 308, 1.6, 'idle', this.timer * 5);
      if (this.mutedPenalty > 0) {
        PixelArt.text(ctx, `🔇 SERVIDOR MUTEADO (${this.mutedPenalty.toFixed(1)}s)...`, 260, 298, 8, '#ff3b5c');
      } else {
        PixelArt.text(ctx, 'Sergio: "Manito préstame 5 luquitas por Yape', 258, 286, 7, '#ffffff', 'left', null);
        PixelArt.text(ctx, 'que rompí el trago de un patadón porfaaa 🙏"', 258, 306, 7, '#00f5d4', 'left', null);
      }

      if (this.yapePopup) {
        PixelArt.drawYapeCard(ctx, 320, 152, this.yapePopup.amount, this.yapePopup.sender);
      }
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 7, p.color, 'center'));
    ctx.restore();
  }
}

// ------------------------------------------------------------
// ETAPA 6: ALQUILER DE BANQUITOS DE PLÁSTICO NEGROS (FIESTA / POLLADA)
// ------------------------------------------------------------
class SillasStage {
  constructor(game) {
    this.game = game;
    this.W = game.W;
    this.H = game.H;
    this.reset();
  }

  reset() {
    this.sergioX = 115;
    this.sergioY = 215;
    this.stackedStools = 0;
    this.maxStack = 4;
    this.wobble = 0;

    this.money = 0;
    this.targetMoney = 120;
    this.timeLeft = 52;

    this.tables = [
      { x: 265, y: 125, need: 2, timer: 11 },
      { x: 475, y: 125, need: 3, timer: 14 },
      { x: 265, y: 272, need: 1, timer: 9 },
      { x: 475, y: 272, need: 2, timer: 12 }
    ];

    this.thiefGuest = null;
    this.thiefTimer = 6.5;

    this.mouseTarget = null;
    this.timer = 0;
    this.animFrame = 0;
    this.popups = [];
    this.shake = 0;
  }

  onAction(cx, cy) {
    if (this.thiefGuest && Math.hypot(this.sergioX - this.thiefGuest.x, this.sergioY - this.thiefGuest.y) < 56) {
      window.audio.sfxTackle();
      this.money = Math.min(this.targetMoney, this.money + 15);
      this.popups.push({
        x: this.thiefGuest.x,
        y: this.thiefGuest.y - 34,
        text: '¡BANQUITO NEGRO RECUPERADO! +S/15',
        color: '#38e54d',
        life: 1.1
      });
      this.thiefGuest = null;
      return;
    }

    if (this.wobble > 0.25) {
      this.wobble = Math.max(0, this.wobble - 0.45);
      window.audio.sfxPocketPush();
    }

    if (Math.hypot(this.sergioX - 68, this.sergioY - 210) < 58) {
      if (this.stackedStools < this.maxStack) {
        this.stackedStools++;
        window.audio.sfxPickup();
        this.popups.push({
          x: 78,
          y: 165,
          text: `TORRE: ${this.stackedStools}/${this.maxStack} BANQUITOS`,
          color: '#ffd43b',
          life: 0.7
        });
        return;
      }
    }

    for (const tb of this.tables) {
      if (tb.need > 0 && this.stackedStools > 0 && Math.hypot(this.sergioX - tb.x, this.sergioY - tb.y) < 66) {
        const delivered = Math.min(tb.need, this.stackedStools);
        tb.need -= delivered;
        this.stackedStools -= delivered;
        const earned = delivered * 10;
        this.money = Math.min(this.targetMoney, this.money + earned);
        window.audio.sfxYape();
        this.popups.push({
          x: tb.x,
          y: tb.y - 36,
          text: `+S/${earned} ALQUILER!`,
          color: '#38e54d',
          life: 0.9
        });
        if (tb.need === 0) {
          tb.timer = 3.2;
        }
        return;
      }
    }

    if (typeof cx === 'number' && typeof cy === 'number' && cy > 56) {
      this.mouseTarget = { x: cx, y: cy };
    }
  }

  update(dt, input) {
    this.timer += dt;
    this.timeLeft -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);

    const speed = 158 - this.stackedStools * 14;
    let vx = 0;
    let vy = 0;
    if (input.left) vx -= 1;
    if (input.right) vx += 1;
    if (input.up) vy -= 1;
    if (input.down) vy += 1;

    let moving = false;
    if (vx !== 0 || vy !== 0) {
      this.mouseTarget = null;
      const len = Math.hypot(vx, vy);
      this.sergioX += (vx / len) * speed * dt;
      this.sergioY += (vy / len) * speed * dt;
      moving = true;
    } else if (this.mouseTarget) {
      const dx = this.mouseTarget.x - this.sergioX;
      const dy = this.mouseTarget.y - this.sergioY;
      const d = Math.hypot(dx, dy);
      if (d > 7) {
        this.sergioX += (dx / d) * speed * dt;
        this.sergioY += (dy / d) * speed * dt;
        moving = true;
      } else {
        this.mouseTarget = null;
      }
    }

    if (moving) {
      this.animFrame += dt * 11;
      if (this.stackedStools >= 3) {
        this.wobble += (this.stackedStools === 4 ? 0.55 : 0.32) * dt;
        if (this.wobble >= 1.0) {
          this.wobble = 0;
          this.stackedStools = 1;
          this.shake = 7;
          window.audio.sfxBump();
          this.popups.push({
            x: this.sergioX,
            y: this.sergioY - 48,
            text: '¡SE CAYÓ LA TORRE DE BANQUITOS!',
            color: '#ff4d6d',
            life: 1.0
          });
        }
      }
    } else {
      this.wobble = Math.max(0, this.wobble - 0.5 * dt);
    }

    this.sergioX = Math.max(32, Math.min(this.W - 30, this.sergioX));
    this.sergioY = Math.max(78, Math.min(this.H - 22, this.sergioY));

    if (this.stackedStools === 0 && Math.hypot(this.sergioX - 68, this.sergioY - 210) < 38) {
      this.stackedStools = 2;
      window.audio.sfxPickup();
    }

    this.tables.forEach((tb) => {
      tb.timer -= dt;
      if (tb.need === 0 && tb.timer <= 0) {
        tb.need = 1 + Math.floor(Math.random() * 3);
        tb.timer = 10 + Math.random() * 4;
      } else if (tb.need > 0 && tb.timer <= 0) {
        this.money = Math.max(0, this.money - 10);
        tb.need = 1 + Math.floor(Math.random() * 3);
        tb.timer = 11;
        window.audio.sfxBeatMiss();
        this.popups.push({ x: tb.x, y: tb.y - 34, text: '¡MESA ENOJADA! -S/10', color: '#ff4d6d', life: 0.9 });
      }
    });

    this.thiefTimer -= dt;
    if (!this.thiefGuest && this.thiefTimer <= 0) {
      this.thiefTimer = 8.0 + Math.random() * 3.0;
      this.thiefGuest = { x: 340, y: 195 };
      window.audio.sfxAlert();
      this.popups.push({ x: 380, y: 155, text: '¡VECINO SE LLEVA TU BANQUITO NEGRO!', color: '#ffd43b', life: 1.2 });
    }

    if (this.thiefGuest) {
      this.thiefGuest.x += 58 * dt;
      if (this.thiefGuest.x > this.W - 18) {
        this.thiefGuest = null;
        this.money = Math.max(0, this.money - 20);
        window.audio.sfxLose();
        this.popups.push({ x: 540, y: 190, text: '¡SE ROBARON EL BANQUITO! -S/20', color: '#ff3b5c', life: 1.2 });
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 24 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    if (this.money >= this.targetMoney) {
      this.game.completeStage(6, {
        bonusText: '¡Hiciste S/ 120 alquilando tus banquitos redondos de plástico negro sin dejar que los vecinos se los roben!'
      });
      return;
    }

    if (this.timeLeft <= 0) {
      this.game.triggerGameOver(
        `¡SE ACABÓ LA FIESTA Y SOLO RECAUDASTE S/ ${this.money} DE S/ ${this.targetMoney}!`,
        'Recoge banquitos negros a la izquierda, entrégalos rápido con ACCIÓN en las mesas y atrapa al vecino que se los lleva.'
      );
    }
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    PixelArt.rect(ctx, 0, 52, this.W, this.H - 52, '#5c6370');
    for (let gx = 20; gx < this.W; gx += 36) {
      PixelArt.rect(ctx, gx, 54, 16, 10, gx % 72 === 0 ? '#ff3b5c' : '#ffd43b');
    }

    PixelArt.rect(ctx, 612, 155, 28, 90, '#2b2d42');
    PixelArt.text(ctx, 'CALLE', 606, 142, 6, '#ff6b8b', 'right');

    PixelArt.panel(ctx, 14, 138, 108, 144, '#1b1f2a', '#ffd43b');
    PixelArt.text(ctx, 'ALMACÉN', 68, 147, 7, '#ffd43b', 'center');
    for (let s = 0; s < 4; s++) {
      PixelArt.drawBlackPlasticStool(ctx, 48, 242 - s * 14, 1.55);
      PixelArt.drawBlackPlasticStool(ctx, 88, 242 - s * 14, 1.55);
    }
    PixelArt.text(ctx, 'TOCA P/ CARGAR', 68, 266, 5, '#baffc4', 'center');

    this.tables.forEach((tb) => {
      PixelArt.rect(ctx, tb.x - 36, tb.y - 22, 72, 44, '#e0fbfc');
      PixelArt.rect(ctx, tb.x - 32, tb.y - 18, 64, 36, '#3d5a80');

      PixelArt.drawBlackPlasticStool(ctx, tb.x - 48, tb.y, 1.25);
      PixelArt.drawBlackPlasticStool(ctx, tb.x + 48, tb.y, 1.25);

      if (tb.need > 0) {
        const urgent = tb.timer < 4;
        PixelArt.panel(ctx, tb.x - 42, tb.y - 52, 84, 28, urgent ? '#420916' : '#161129', urgent ? '#ff3b5c' : '#38e54d');
        PixelArt.drawBlackPlasticStool(ctx, tb.x - 20, tb.y - 37, 0.9);
        PixelArt.text(ctx, `x${tb.need} (${Math.ceil(tb.timer)}s)`, tb.x + 12, tb.y - 42, 6, '#ffffff', 'center');
      } else {
        PixelArt.text(ctx, '¡SERVIDOS!', tb.x, tb.y - 34, 6, '#38e54d', 'center');
      }
    });

    if (this.thiefGuest) {
      const tx = this.thiefGuest.x;
      const ty = this.thiefGuest.y;
      PixelArt.drawThief(ctx, tx, ty, this.timer * 10, true);
      PixelArt.drawBlackPlasticStool(ctx, tx + 16, ty - 8, 1.45);
      PixelArt.panel(ctx, tx - 56, ty - 44, 112, 18, '#3b0008', '#ff3b5c');
      PixelArt.text(ctx, '¡ATRÁPALO CON ACCIÓN!', tx, ty - 39, 5, '#ffd43b', 'center');
    }

    PixelArt.drawSergio(ctx, this.sergioX, this.sergioY, 1.9, 'walk', this.animFrame);
    for (let i = 0; i < this.stackedStools; i++) {
      const sway = Math.sin(this.timer * 12) * this.wobble * (i + 1) * 4;
      PixelArt.drawBlackPlasticStool(ctx, this.sergioX + 16 + sway, this.sergioY - 8 - i * 13, 1.45);
    }

    this.popups.forEach((p) => PixelArt.text(ctx, p.text, p.x, p.y, 6, p.color, 'center'));

    PixelArt.panel(ctx, 8, 4, 624, 44, '#141024', '#f5b942');
    PixelArt.drawBlackPlasticStool(ctx, 30, 27, 1.35);
    PixelArt.text(ctx, `CAJA: S/ ${this.money} / S/ ${this.targetMoney}`, 52, 19, 8, '#38e54d');
    PixelArt.text(ctx, `CARGANDO: ${this.stackedStools}/4`, 290, 19, 8, '#ffd43b');
    PixelArt.text(ctx, `TIEMPO: ${Math.ceil(this.timeLeft)}s`, 488, 19, 8, '#6be2ff');

    ctx.restore();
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

window.MotoStage = MotoStage;
window.PolloStage = PolloStage;
window.MakisStage = MakisStage;
window.FiguritasStage = FiguritasStage;
window.BotellaDiscordStage = BotellaDiscordStage;
window.SillasStage = SillasStage;
window.ConstruccionStage = ConstruccionStage;
window.ProfePieStage = ProfePieStage;
