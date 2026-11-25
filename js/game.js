// ============================================================
// F.M.R. GAME - MOTOR PRINCIPAL, MULTI-TOUCH CELULAR E HISTORIA
// ============================================================

const STAGE_INTROS = {
  1: {
    badge: 'CAPÍTULO 1 DE 4 — MOVIMIENTO PARABÓLICO (DIFÍCIL)',
    title: 'RUMBO A LA CITA EN TINGO MARÍA (45-58 km/h)',
    story: [
      'Sergio Miranda Murrieta sale en su moto por Tingo María rumbo',
      'a ver a su "casi nada". ¡Entre mototaxis locas, manchas de',
      'aceite, lluvia y notificaciones vibrando, vigila la CÁMARA',
      'DEL BOLSILLO para hundir el celular antes que vuele (h=1.2m)!'
    ],
    controls: 'CRUCETA / WASD: Esquivar  |  ACCIÓN / TAP: Meter celular al bolsillo',
    bgm: 'moto'
  },
  2: {
    badge: 'CAPÍTULO 2 DE 4 — DINÁMICA Y SUPERVIVENCIA URBANA',
    title: 'ASALTO EN POLLERÍA "EL GORDITO" (2880 J)',
    story: [
      '¡Un choro te arrebata el Pollo a la Brasa, mete piques y te',
      'arroja cajas y plátanos! Administra tus 5 rayos de AIRE,',
      'come AJÍ para recuperar turbo, supera su 1ra FINTA y ponte',
      'en SU MISMO CARRIL para clavarle la tacleada antes que enfríe.'
    ],
    controls: 'ARRIBA/ABAJO o TOCAR CARRIL: Moverse  |  ACCIÓN: Sprint y TACLEAR',
    bgm: 'pollo'
  },
  3: {
    badge: 'CAPÍTULO 3 DE 4 — HIDRODINÁMICA EN EL SEMÁFORO',
    title: '5 BARRAS DE MAKIS Y 4L DE CHICHA (500 mm)',
    story: [
      'Tu "casi nada" canceló la cita por "asesoría con el Profe',
      'Gardin". Tras devorar 5 barras de makis y 4L de chicha, toca',
      'expulsar 500 mm directo de la boca al poste amarillo... ¡pero',
      'AGUANTA sin vomitar cada vez que pase el SERENAZGO!'
    ],
    controls: '1° 4 GOLPES EN RITMO -> 2° ¡RÁFAGA DE TAPS! (¡Pausa con Serenazgo!)',
    bgm: 'makis'
  },
  4: {
    badge: 'CAPÍTULO 4 DE 4 — ECONOMÍA DOMÉSTICA Y EXPROPIACIÓN',
    title: 'TERRENO DE LOS SUEGROS (200 m² / $40,500 USD)',
    story: [
      'Alterna LADRILLOS y CEMENTO para levantar los 90 m² sin que',
      'el perro despierte a los suegros ni te atrapen sus conos [!].',
      'SECRETO: Investiga los arbustos arriba a la derecha para',
      'descubrir el EASTER EGG del PROFE GARDIN...'
    ],
    controls: 'CRUCETA / WASD / TOCAR MAPA: Moverse  |  ACCIÓN: Construir muro',
    bgm: 'obra'
  }
};

class FMRGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.W = 640;
    this.H = 360;

    this.state = 'title';
    this.currentStageNum = 1;
    this.activeStage = null;
    this.easterEggUnlocked = false;

    this.clearInfo = { bonusText: '', easterEggEnding: false };
    this.gameOverInfo = { title: '', tip: '' };
    this.titleTimer = 0;

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      actionHeld: false
    };

    this.swipeStartY = null;
    this.bindEvents();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindEvents() {
    // Teclado PC
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.input.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.input.down = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = true;

      if (!e.repeat) {
        if (this.state === 'playing' && this.activeStage && this.activeStage.onKeyTap) {
          this.activeStage.onKeyTap(e.code);
        }
        if (e.code === 'Space' || e.code === 'Enter') {
          this.input.actionHeld = true;
          this.handlePrimaryAction();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.input.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.input.down = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = false;
      if (e.code === 'Space' || e.code === 'Enter') this.input.actionHeld = false;
    });

    // Pantalla / Canvas: soporta Clicks rápidos, Multi-Touch y Swipe vertical en celular!
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * this.W;
      const cy = ((e.clientY - rect.top) / rect.height) * this.H;
      this.swipeStartY = e.clientY;
      this.input.actionHeld = true;
      this.handlePrimaryAction(cx, cy);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.swipeStartY !== null && this.state === 'playing' && this.activeStage && this.activeStage.onKeyTap) {
        const dy = e.clientY - this.swipeStartY;
        if (Math.abs(dy) > 26) {
          this.activeStage.onKeyTap(dy < 0 ? 'ArrowUp' : 'ArrowDown');
          this.swipeStartY = e.clientY;
        }
      }
    });

    window.addEventListener('pointerup', () => {
      this.input.actionHeld = false;
      this.swipeStartY = null;
    });

    // Botón grande ¡ACCIÓN! independiente (Multi-Touch sin interferir con la cruceta!)
    const btnAction = document.getElementById('btn-action');
    if (btnAction) {
      btnAction.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        btnAction.classList.add('pressed');
        this.input.actionHeld = true;
        this.handlePrimaryAction();
      });
      const releaseAction = () => {
        btnAction.classList.remove('pressed');
        this.input.actionHeld = false;
      };
      btnAction.addEventListener('pointerup', releaseAction);
      btnAction.addEventListener('pointercancel', releaseAction);
      btnAction.addEventListener('pointerleave', releaseAction);
    }

    // Cruceta D-Pad Multi-Touch deslizante (puedes deslizar el pulgar entre flechas en celular!)
    const dpad = document.getElementById('touch-dpad');
    if (dpad) {
      let dpadPointerId = null;

      const updateDpadFromPoint = (clientX, clientY, isInitialTap) => {
        const rect = dpad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const deadzone = 12;

        const prevUp = this.input.up;
        const prevDown = this.input.down;

        this.input.left = dx < -deadzone;
        this.input.right = dx > deadzone;
        this.input.up = dy < -deadzone;
        this.input.down = dy > deadzone;

        // Disparo discreto para cambio de carril en Etapa 2 (Pollo)
        if (this.state === 'playing' && this.activeStage && this.activeStage.onKeyTap) {
          if (this.input.up && (!prevUp || isInitialTap)) this.activeStage.onKeyTap('ArrowUp');
          if (this.input.down && (!prevDown || isInitialTap)) this.activeStage.onKeyTap('ArrowDown');
        }

        dpad.querySelector('.up')?.classList.toggle('pressed', this.input.up);
        dpad.querySelector('.down')?.classList.toggle('pressed', this.input.down);
        dpad.querySelector('.left')?.classList.toggle('pressed', this.input.left);
        dpad.querySelector('.right')?.classList.toggle('pressed', this.input.right);
      };

      const clearDpad = (e) => {
        if (dpadPointerId !== null && e && e.pointerId !== undefined && e.pointerId !== dpadPointerId) return;
        dpadPointerId = null;
        this.input.up = false;
        this.input.down = false;
        this.input.left = false;
        this.input.right = false;
        dpad.querySelectorAll('.pad-btn').forEach((b) => b.classList.remove('pressed'));
      };

      dpad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dpadPointerId = e.pointerId;
        if (dpad.setPointerCapture) dpad.setPointerCapture(e.pointerId);
        updateDpadFromPoint(e.clientX, e.clientY, true);
      });

      dpad.addEventListener('pointermove', (e) => {
        if (e.pointerId === dpadPointerId) {
          e.preventDefault();
          updateDpadFromPoint(e.clientX, e.clientY, false);
        }
      });

      dpad.addEventListener('pointerup', clearDpad);
      dpad.addEventListener('pointercancel', clearDpad);
    }

    // Selección directa E1..E4
    [1, 2, 3, 4].forEach((n) => {
      const b = document.getElementById(`btn-stage-${n}`);
      if (b) {
        b.addEventListener('click', () => {
          window.audio.init();
          window.audio.sfxSelect();
          this.prepareStage(n);
        });
      }
    });

    // CRT toggle
    const btnCrt = document.getElementById('btn-crt');
    const screenContainer = document.getElementById('screen-container');
    if (btnCrt && screenContainer) {
      btnCrt.addEventListener('click', () => {
        screenContainer.classList.toggle('crt');
        btnCrt.classList.toggle('active');
      });
    }

    // Mute toggle
    const btnMute = document.getElementById('btn-mute');
    if (btnMute) {
      btnMute.addEventListener('click', () => {
        const muted = window.audio.toggleMute();
        btnMute.textContent = muted ? '🔇' : '🔊';
      });
    }

    // Pantalla completa en celular / PC
    const btnFs = document.getElementById('btn-fullscreen');
    if (btnFs) {
      btnFs.addEventListener('click', () => {
        const root = document.documentElement;
        if (!document.fullscreenElement && root.requestFullscreen) {
          root.requestFullscreen().catch(() => {});
        } else if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      });
    }
  }

  updateTopStageButtons() {
    [1, 2, 3, 4].forEach((n) => {
      const b = document.getElementById(`btn-stage-${n}`);
      if (b) {
        b.classList.toggle('current', this.state !== 'title' && this.currentStageNum === n);
      }
    });
  }

  handlePrimaryAction(cx, cy) {
    window.audio.init();

    if (this.state === 'title') {
      window.audio.sfxSelect();
      this.easterEggUnlocked = false;
      this.prepareStage(1);
      return;
    }

    if (this.state === 'intro') {
      window.audio.sfxSelect();
      this.startStageGameplay();
      return;
    }

    if (this.state === 'playing' && this.activeStage) {
      this.activeStage.onAction(cx, cy);
      return;
    }

    if (this.state === 'gameover') {
      window.audio.sfxSelect();
      this.startStageGameplay();
      return;
    }

    if (this.state === 'stage_clear') {
      window.audio.sfxSelect();
      if (this.currentStageNum < 4) {
        this.prepareStage(this.currentStageNum + 1);
      } else {
        this.state = 'ending';
        window.audio.playBGM('title');
      }
      return;
    }

    if (this.state === 'ending') {
      window.audio.sfxSelect();
      this.state = 'title';
      this.updateTopStageButtons();
      window.audio.playBGM('title');
    }
  }

  prepareStage(stageNum) {
    this.currentStageNum = stageNum;
    this.state = 'intro';
    this.updateTopStageButtons();
    const info = STAGE_INTROS[stageNum];
    window.audio.playBGM(info.bgm);
  }

  startStageGameplay() {
    this.state = 'playing';
    if (this.currentStageNum === 1) this.activeStage = new MotoStage(this);
    else if (this.currentStageNum === 2) this.activeStage = new PolloStage(this);
    else if (this.currentStageNum === 3) this.activeStage = new MakisStage(this);
    else this.activeStage = new ConstruccionStage(this);
  }

  completeStage(stageNum, details = {}) {
    window.audio.sfxWin();
    this.clearInfo = {
      bonusText: details.bonusText || '¡Etapa superada!',
      easterEggEnding: Boolean(details.easterEggEnding)
    };
    this.state = 'stage_clear';
  }

  triggerGameOver(title, tip) {
    window.audio.sfxLose();
    this.gameOverInfo = { title, tip };
    this.state = 'gameover';
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.titleTimer += dt;
    if (this.state === 'playing' && this.activeStage) {
      this.activeStage.update(dt, this.input);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    if (this.state === 'title') {
      this.renderTitle(ctx);
    } else if (this.state === 'intro') {
      this.renderIntroCard(ctx);
    } else if (this.state === 'playing' && this.activeStage) {
      this.activeStage.render(ctx);
    } else if (this.state === 'stage_clear') {
      this.renderStageClear(ctx);
    } else if (this.state === 'gameover') {
      this.renderGameOver(ctx);
    } else if (this.state === 'ending') {
      this.renderEnding(ctx);
    }
  }

  renderTitle(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#120d22');
    for (let i = 0; i < 28; i++) {
      const sx = (i * 73 + Math.floor(this.titleTimer * 18)) % this.W;
      const sy = (i * 41) % 210;
      PixelArt.rect(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#ffd43b' : '#7b2cbf');
    }

    PixelArt.rect(ctx, 0, 272, this.W, 88, '#231c38');
    PixelArt.rect(ctx, 0, 272, this.W, 5, '#f5b942');

    PixelArt.panel(ctx, 48, 18, 544, 112, '#1d1436', '#f5b942');
    PixelArt.text(ctx, 'F.M.R. GAME', 320, 32, 24, '#ff3b5c', 'center', '#000000');
    PixelArt.text(ctx, 'FRACASADO, MACETA Y RECONTRACACHUDO', 320, 70, 10, '#ffd43b', 'center');
    PixelArt.text(ctx, 'PROTAGONISTA: SERGIO MIRANDA MURRIETA', 320, 94, 8, '#6be2ff', 'center');
    PixelArt.text(ctx, 'EDICIÓN MÓVIL & PC — MODO DIFÍCIL (100% Ficción)', 320, 112, 6, '#b8afd4', 'center');

    // Escena animada de portada
    PixelArt.drawSergioMoto(ctx, 130, 244, 0.35 + Math.sin(this.titleTimer * 4) * 0.25, Math.floor(this.titleTimer * 10));
    PixelArt.drawSergio(ctx, 285, 240, 2.5, 'run', this.titleTimer * 8);
    PixelArt.drawThief(ctx, 358, 244, this.titleTimer * 8, true);
    PixelArt.rect(ctx, 450, 195, 16, 77, '#ffd60a');
    PixelArt.rect(ctx, 450, 245, 16, 27, '#8e24aa');
    PixelArt.drawEasterEggCouple(ctx, 545, 244, false, this.titleTimer);

    if (Math.floor(this.titleTimer * 2.5) % 2 === 0) {
      PixelArt.panel(ctx, 135, 146, 370, 38, '#2b123f', '#38e54d');
      PixelArt.text(ctx, 'TOCA LA PANTALLA O ESPACIO PARA JUGAR', 320, 161, 8, '#baffc4', 'center');
    }

    PixelArt.text(ctx, '1.Tingo María  ->  2.Pollo a la Brasa  ->  3.Makis y Chicha  ->  4.Profe Gardin', 320, 304, 6, '#e0d9f5', 'center');
    PixelArt.text(ctx, 'Compatible con Celular (Multi-Touch) y Teclado/Mouse', 320, 325, 6, '#9c92ba', 'center');
  }

  renderIntroCard(ctx) {
    const info = STAGE_INTROS[this.currentStageNum];
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#1b162b');
    PixelArt.panel(ctx, 36, 20, 568, 320, '#f4ebd9', '#8c6239');

    PixelArt.rect(ctx, 50, 34, 540, 28, '#231c38');
    PixelArt.text(ctx, info.badge, 320, 44, 8, '#ffd43b', 'center', null);

    PixelArt.text(ctx, info.title, 320, 78, 10, '#7a1c1c', 'center', null);

    info.story.forEach((line, idx) => {
      PixelArt.text(ctx, line, 62, 110 + idx * 22, 8, '#1e1b24', 'left', null);
    });

    PixelArt.panel(ctx, 58, 210, 524, 54, '#241c38', '#f5b942');
    PixelArt.text(ctx, 'CONTROLES EN PC Y CELULAR:', 320, 220, 7, '#ffd43b', 'center');
    PixelArt.text(ctx, info.controls, 320, 240, 7, '#ffffff', 'center');

    if (Math.floor(this.titleTimer * 3) % 2 === 0) {
      PixelArt.panel(ctx, 155, 280, 330, 40, '#1b5e20', '#38e54d');
      PixelArt.text(ctx, '¡TOCA ACCIÓN / PANTALLA PARA INICIAR!', 320, 296, 8, '#ffffff', 'center');
    }
  }

  renderStageClear(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#12211c');
    PixelArt.panel(ctx, 55, 44, 530, 272, '#182f27', '#38e54d');

    PixelArt.text(ctx, `¡ETAPA ${this.currentStageNum} SUPERADA!`, 320, 70, 14, '#38e54d', 'center');
    PixelArt.drawSergio(ctx, 320, 146, 3, 'idle', this.titleTimer * 4);

    const words = this.clearInfo.bonusText.split(' ');
    let line1 = '';
    let line2 = '';
    words.forEach((w) => {
      if ((line1 + ' ' + w).length < 54) line1 += (line1 ? ' ' : '') + w;
      else line2 += (line2 ? ' ' : '') + w;
    });
    PixelArt.text(ctx, line1, 320, 196, 7, '#ffd43b', 'center');
    if (line2) PixelArt.text(ctx, line2, 320, 214, 7, '#ffd43b', 'center');

    const nextLabel = this.currentStageNum < 4
      ? `IR A ETAPA ${this.currentStageNum + 1} [TOCA O ESPACIO]`
      : 'VER FINAL DE LA SAGA [TOCA O ESPACIO]';

    PixelArt.panel(ctx, 125, 248, 390, 42, '#254a3d', '#ffd43b');
    PixelArt.text(ctx, nextLabel, 320, 265, 8, '#ffffff', 'center');
  }

  renderGameOver(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#260b14');
    PixelArt.panel(ctx, 46, 40, 548, 280, '#1f0c16', '#ff3b5c');

    PixelArt.text(ctx, '¡FRACASO EN LA ETAPA!', 320, 64, 13, '#ff3b5c', 'center');
    PixelArt.text(ctx, this.gameOverInfo.title, 320, 100, 8, '#ffd43b', 'center');

    const words = this.gameOverInfo.tip.split(' ');
    let l1 = '';
    let l2 = '';
    let l3 = '';
    words.forEach((w) => {
      if ((l1 + ' ' + w).length < 56) l1 += (l1 ? ' ' : '') + w;
      else if ((l2 + ' ' + w).length < 56) l2 += (l2 ? ' ' : '') + w;
      else l3 += (l3 ? ' ' : '') + w;
    });
    PixelArt.text(ctx, l1, 320, 142, 7, '#ffffff', 'center');
    if (l2) PixelArt.text(ctx, l2, 320, 162, 7, '#ffffff', 'center');
    if (l3) PixelArt.text(ctx, l3, 320, 182, 7, '#ffffff', 'center');

    PixelArt.panel(ctx, 140, 242, 360, 44, '#421222', '#ffd43b');
    PixelArt.text(ctx, 'REINTENTAR [TOCA PANTALLA / ESPACIO]', 320, 260, 8, '#ffffff', 'center');
  }

  renderEnding(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#160f29');
    PixelArt.panel(ctx, 36, 22, 568, 316, '#1f1638', '#f5b942');

    if (this.easterEggUnlocked || this.clearInfo.easterEggEnding) {
      PixelArt.text(ctx, '¡FINAL SECRETO DESBLOQUEADO!', 320, 42, 12, '#38e54d', 'center');
      PixelArt.text(ctx, 'RANGO: MACETA CON DIGNIDAD RECUPERADA', 320, 66, 8, '#ffd43b', 'center');

      PixelArt.drawSergio(ctx, 210, 148, 2.8, 'blueprint', this.titleTimer * 5);
      PixelArt.drawEasterEggCouple(ctx, 415, 148, true, this.titleTimer);

      PixelArt.text(ctx, 'Resumen Cronológico de Sergio Miranda Murrieta:', 320, 194, 7, '#6be2ff', 'center');
      PixelArt.text(ctx, '1. Hundió su celular al bolsillo bajo lluvia en Tingo María.', 320, 214, 7, '#ffffff', 'center');
      PixelArt.text(ctx, '2. Superó la finta del choro y tacleó a 2880 J por su Pollo.', 320, 230, 7, '#ffffff', 'center');
      PixelArt.text(ctx, '3. Expulsó los 500 mm de makis y chicha esquivando al Serenazgo.', 320, 246, 7, '#ffffff', 'center');
      PixelArt.text(ctx, '4. Descubrió al Profe Gardin y compró SU PROPIO LOTE.', 320, 262, 7, '#baffc4', 'center');
    } else {
      PixelArt.text(ctx, '¡SAGA F.M.R. COMPLETADA!', 320, 42, 13, '#ff4d6d', 'center');
      PixelArt.text(ctx, 'FINAL A: DONACIÓN FORZOSA ($40,500 PERDIDOS)', 320, 66, 8, '#ffd43b', 'center');

      PixelArt.drawSergio(ctx, 320, 145, 2.8, 'idle', this.titleTimer * 4);

      PixelArt.text(ctx, 'Construiste la casa entera esquivando al perro y a los suegros...', 320, 198, 7, '#ffffff', 'center');
      PixelArt.text(ctx, '¡pero al año tu "casi nada" igual se fue con el Profe Gardin!', 320, 216, 7, '#ff8fa3', 'center');
      PixelArt.text(ctx, 'SECRETO: Juega E4 e investiga detrás de los arbustos de', 320, 244, 7, '#38e54d', 'center');
      PixelArt.text(ctx, 'arriba a la derecha para descubrir al Profe Gardin.', 320, 260, 7, '#38e54d', 'center');
    }

    PixelArt.panel(ctx, 150, 286, 340, 36, '#2d204f', '#6be2ff');
    PixelArt.text(ctx, 'VOLVER AL TÍTULO [TOCA / ESPACIO]', 320, 300, 8, '#ffffff', 'center');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new FMRGame();
});
