// ============================================================
// F.M.R. GAME - CINEMÁTICAS ANIMADAS, MÚSICA SELVÁTICA Y SAGA 9 ETAPAS
// ============================================================

const CINEMATICS = {
  1: {
    tag: 'ETAPA 1 • TINGO MARÍA',
    caption: '¡Rumbo a tu cita! Esquiva y mete el celular al bolsillo.',
    hint: 'MOVER: Cruceta/WASD  •  ACCIÓN: Hundir celular',
    bgm: 'moto'
  },
  2: {
    tag: 'ETAPA 2 • POLLERÍA EL GORDITO',
    caption: '¡Se llevan tu Pollo a la Brasa! Corre con Ají y taclea.',
    hint: 'ARRIBA/ABAJO: Carril  •  ACCIÓN: Correr y TACLEAR',
    bgm: 'pollo'
  },
  3: {
    tag: 'ETAPA 3 • EXCESO DE MAKIS Y CHICHA',
    caption: '5 barras de makis y 4L de chicha... ¡Expulsa con ritmo!',
    hint: 'ACCIÓN: 4 golpes en verde -> Ráfaga (¡Pausa con Serenazgo!)',
    bgm: 'makis'
  },
  4: {
    tag: 'ETAPA 4 • ÁLBUM EN PLENA CLASE',
    caption: 'Pega tus figuritas del Mundial sin salir en Facebook.',
    hint: 'ABAJO / BOTÓN: Tapar álbum  •  ACCIÓN: Pegar figurita',
    bgm: 'clase'
  },
  5: {
    tag: 'ETAPA 5 • YAPE DE EMERGENCIA',
    caption: 'Patea la botella y pídele S/ 20 a Jose Fernando Velasquez Garcia.',
    hint: 'ACCIÓN: Patear botella -> Buscar a Jose Fernando en Discord',
    bgm: 'discord'
  },
  6: {
    tag: 'ETAPA 6 • BANCO DE LA NACIÓN',
    caption: 'Alquila tus banquitos negros en la cola del Banco de la Nación.',
    hint: 'IZQ/DER o TOCAR COLA: Ir al cliente  •  ACCIÓN: Alquilar/Recoger',
    bgm: 'sillas'
  },
  7: {
    tag: 'ETAPA 7 • TERRENO DE LOS SUEGROS (2.5D)',
    caption: 'Construye sin que miren los suegros... ¿y esos arbustos?',
    hint: 'IZQ/DER: Moverse y esconderse  •  ACCIÓN: Cargar y construir',
    bgm: 'obra'
  },
  8: {
    tag: 'ETAPA 8 • AJUSTE ACADÉMICO',
    caption: '¡Esquiva los 05 y dale 6 veces en el pie al Profe Gardin!',
    hint: 'IZQ/DER: Apuntar con viento  •  ACCIÓN: Disparar al zapato',
    bgm: 'duelo'
  },
  9: {
    tag: 'BOSS FINAL • STREET FIGHTER',
    caption: '¡Tu alter ego EL DIABLO se separa de ti y se roba a tu casi nada!',
    hint: '◀/▶: Mover/Cubrirse • ▲: Saltar • ACCIÓN: Combo / HADOUKEN',
    bgm: 'boss'
  }
};

const TOTAL_STAGES = 9;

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
    this.cineTimer = 0;
    this.lightningPlayed = false;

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

    for (let n = 1; n <= TOTAL_STAGES; n++) {
      const b = document.getElementById(`btn-stage-${n}`);
      if (b) {
        b.addEventListener('click', () => {
          window.audio.init();
          window.audio.sfxSelect();
          this.prepareStage(n);
        });
      }
    }

    const btnMute = document.getElementById('btn-mute');
    if (btnMute) {
      btnMute.addEventListener('click', () => {
        const muted = window.audio.toggleMute();
        btnMute.textContent = muted ? '🔇' : '🔊';
      });
    }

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
    for (let n = 1; n <= TOTAL_STAGES; n++) {
      const b = document.getElementById(`btn-stage-${n}`);
      if (b) {
        b.classList.toggle('current', this.state !== 'title' && this.currentStageNum === n);
      }
    }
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
      // En la cinemática épica del Diablo (E9), dejar ver al menos 1.4s de la separación si recién entró, o saltar al toque después
      if (this.currentStageNum === 9 && this.cineTimer < 1.2) {
        this.cineTimer = 1.25;
        return;
      }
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
      if (this.currentStageNum < TOTAL_STAGES) {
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
    this.cineTimer = 0;
    this.lightningPlayed = false;
    this.updateTopStageButtons();
    const info = CINEMATICS[stageNum];
    window.audio.playBGM(info.bgm);
  }

  startStageGameplay() {
    this.state = 'playing';
    switch (this.currentStageNum) {
      case 1: this.activeStage = new MotoStage(this); break;
      case 2: this.activeStage = new PolloStage(this); break;
      case 3: this.activeStage = new MakisStage(this); break;
      case 4: this.activeStage = new FiguritasStage(this); break;
      case 5: this.activeStage = new BotellaDiscordStage(this); break;
      case 6: this.activeStage = new SillasStage(this); break;
      case 7: this.activeStage = new ConstruccionStage(this); break;
      case 8: this.activeStage = new ProfePieStage(this); break;
      case 9:
      default:
        this.activeStage = new DiabloBossStage(this);
        break;
    }
  }

  completeStage(stageNum, details = {}) {
    window.audio.sfxWin();
    this.clearInfo = {
      bonusText: details.bonusText || '¡Etapa completada!',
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
    if (this.state === 'intro') {
      this.cineTimer += dt;
      if (this.currentStageNum === 9 && this.cineTimer >= 1.2 && !this.lightningPlayed) {
        this.lightningPlayed = true;
        window.audio.sfxLightning();
      }
    } else if (this.state === 'playing' && this.activeStage) {
      this.activeStage.update(dt, this.input);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    if (this.state === 'title') {
      this.renderTitle(ctx);
    } else if (this.state === 'intro') {
      this.renderCinematic(ctx);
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

  // PORTADA CON PALMERAS SELVÁTICAS Y SERGIO VS EL DIABLO
  renderTitle(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#0d1f17');
    // Atardecer amazónico al fondo
    PixelArt.rect(ctx, 0, 145, this.W, 130, '#1b4332');
    PixelArt.drawPalm(ctx, 58, 272);
    PixelArt.drawPalm(ctx, 582, 272);

    PixelArt.rect(ctx, 0, 272, this.W, 88, '#132a1f');
    PixelArt.rect(ctx, 0, 272, this.W, 5, '#f5b942');

    PixelArt.panel(ctx, 44, 14, 552, 108, '#162e22', '#f5b942');
    PixelArt.text(ctx, 'F.M.R. GAME', 320, 28, 24, '#ff3b5c', 'center', '#000000');
    PixelArt.text(ctx, 'FRACASADO, MACETA Y RECONTRACACHUDO', 320, 66, 10, '#ffd43b', 'center');
    PixelArt.text(ctx, 'SERGIO MIRANDA MURRIETA vs EL DIABLO', 320, 90, 8, '#38e54d', 'center');

    // Desfile visual animado en portada
    PixelArt.drawSergioMoto(ctx, 135, 244, 0.35 + Math.sin(this.titleTimer * 4) * 0.25, Math.floor(this.titleTimer * 10));
    PixelArt.drawSergio(ctx, 272, 238, 2.4, 'punch', this.titleTimer * 8);
    PixelArt.drawBlackPlasticStool(ctx, 348, 256, 1.8);
    PixelArt.drawElDiablo(ctx, 430, 236, 2.4, 'idle', this.titleTimer, true);
    PixelArt.drawCasiNada(ctx, 505, 242, 2.1, this.titleTimer * 5);

    if (Math.floor(this.titleTimer * 2.5) % 2 === 0) {
      PixelArt.panel(ctx, 140, 140, 360, 38, '#2b123f', '#38e54d');
      PixelArt.text(ctx, '¡TOCA PANTALLA O ESPACIO PARA JUGAR!', 320, 155, 8, '#baffc4', 'center');
    }

    PixelArt.text(ctx, '🌴 9 Etapas con Cinemáticas y Cumbia Selvática 8-Bit 🌴', 320, 298, 7, '#ffd43b', 'center');
    PixelArt.text(ctx, 'Usa E1..E8 o BOSS arriba para elegir etapa libremente', 320, 322, 6, '#95d5b2', 'center');
  }

  // ------------------------------------------------------------
  // MOTOR DE CINEMÁTICAS ANIMADAS CON POQUITO TEXTO (SÚPER VISUALES!)
  // ------------------------------------------------------------
  renderCinematic(ctx) {
    const t = this.cineTimer;
    const s = this.currentStageNum;
    const info = CINEMATICS[s];

    // Escenario animado único por cada etapa (entre barras de cine widescreen!)
    PixelArt.rect(ctx, 0, 48, this.W, 248, '#162636');

    if (s === 1) {
      // Escena 1: Moto saliendo por Tingo María hacia un corazón mientras el cel salta del bolsillo!
      PixelArt.rect(ctx, 0, 48, this.W, 165, '#6ec6ff');
      PixelArt.rect(ctx, 0, 213, this.W, 83, '#3b3e47');
      PixelArt.drawPalm(ctx, 120, 212);
      PixelArt.drawPalm(ctx, 490, 212);
      const mx = Math.min(310, 80 + t * 135);
      PixelArt.drawSergioMoto(ctx, mx, 242, Math.abs(Math.sin(t * 6)) * 0.85, Math.floor(t * 14));
      PixelArt.drawCasiNada(ctx, 520, 236, 2.3, t * 5);
      PixelArt.text(ctx, '♥', 520, 192 - Math.abs(Math.sin(t * 5)) * 10, 12, '#ff4d88', 'center');
    } else if (s === 2) {
      // Escena 2: Sergio sale feliz de la pollería y el choro le arranca el pollo!
      PixelArt.rect(ctx, 0, 48, this.W, 170, '#f2dfc4');
      PixelArt.rect(ctx, 0, 218, this.W, 78, '#434652');
      PixelArt.panel(ctx, 180, 66, 280, 34, '#ffd166', '#5c2409');
      PixelArt.text(ctx, 'POLLERÍA "EL GORDITO"', 320, 79, 9, '#5c2409', 'center', null);
      PixelArt.drawSergio(ctx, 215, 236, 2.6, t > 0.8 ? 'run' : 'idle', t * 10);
      const tx = t < 0.8 ? 255 : Math.min(545, 255 + (t - 0.8) * 195);
      PixelArt.drawThief(ctx, tx, 238, t * 12, true);
      if (t > 0.8) PixelArt.text(ctx, '¡MI POLLO!', 215, 182, 8, '#ff3b5c', 'center');
    } else if (s === 3) {
      // Escena 3: Cita cancelada -> 5 barras de makis + 4 jarras de chicha -> corriendo al poste amarillo!
      PixelArt.rect(ctx, 0, 48, this.W, 248, '#1e1b33');
      PixelArt.rect(ctx, 470, 62, 26, 224, '#ffd60a'); // poste amarillo
      for (let m = 0; m < 5; m++) {
        PixelArt.rect(ctx, 100 + m * 32, 242, 24, 14, '#11161a');
        PixelArt.rect(ctx, 104 + m * 32, 244, 16, 10, '#ffffff');
      }
      PixelArt.rect(ctx, 280, 226, 22, 30, '#7b1fa2');
      const sx = Math.min(415, 175 + t * 110);
      PixelArt.drawSergioAtPost(ctx, sx, 242, 2.7, t > 2.1, 1);
    } else if (s === 4) {
      // Escena 4: Sergio en carpeta sacando figuritas brillantes mientras el sapo asoma el celular!
      PixelArt.rect(ctx, 0, 48, this.W, 248, '#283618');
      PixelArt.rect(ctx, 170, 68, 300, 72, '#1b4332');
      PixelArt.text(ctx, 'PROFE EN PIZARRA...', 320, 98, 8, '#e9ecef', 'center');
      PixelArt.rect(ctx, 220, 225, 190, 45, '#7f4f24');
      PixelArt.drawSergio(ctx, 290, 218, 2.5, 'idle', t * 4);
      PixelArt.rect(ctx, 325, 206, 36, 24, '#ffd43b'); // álbum brillante
      PixelArt.text(ctx, '📸', 465, 204 + Math.sin(t * 7) * 6, 14, '#ffffff', 'center');
    } else if (s === 5) {
      // Escena 5: Patadón a la botella -> Llamando a JOSE FERNANDO VELASQUEZ GARCIA por Yape!
      PixelArt.rect(ctx, 0, 48, this.W, 248, '#1d1633');
      if (t < 1.8) {
        PixelArt.drawSergio(ctx, 230 + t * 55, 232, 2.6, t > 1.0 ? 'kick' : 'run', t * 10);
        if (t < 1.2) PixelArt.drawGlassBottle(ctx, 355, 238, 2.6);
        else PixelArt.text(ctx, '💥 ¡CRASH!', 375, 215, 10, '#38e54d', 'center');
      } else {
        PixelArt.drawSergio(ctx, 175, 234, 2.6, 'idle', t * 5);
        PixelArt.drawYapeCard(ctx, 275, 128, 20, 'Jose Fernando Velasquez G.');
      }
    } else if (s === 6) {
      // Escena 6: Cola del BANCO DE LA NACIÓN bajo el solazo y Sergio trayendo sus banquitos negros!
      PixelArt.rect(ctx, 0, 48, this.W, 168, '#74c0fc');
      PixelArt.rect(ctx, 0, 216, this.W, 80, '#6c757d');
      PixelArt.panel(ctx, 330, 74, 270, 142, '#edede9', '#d62828');
      PixelArt.rect(ctx, 334, 78, 262, 28, '#d62828');
      PixelArt.text(ctx, 'BANCO DE LA NACIÓN', 465, 88, 8, '#ffffff', 'center', null);
      // Gente cansada en la cola
      for (let q = 0; q < 3; q++) {
        PixelArt.rect(ctx, 260 + q * 65, 200, 18, 36, '#3d5a80');
        PixelArt.rect(ctx, 262 + q * 65, 184, 14, 15, '#e0ac8b');
        PixelArt.text(ctx, '💦', 269 + q * 65, 166, 8, '#ffffff', 'center');
      }
      const sx = Math.min(205, 75 + t * 85);
      PixelArt.drawSergio(ctx, sx, 224, 2.3, 'walk', t * 10);
      PixelArt.drawBlackPlasticStool(ctx, sx + 22, 216, 1.8);
      PixelArt.drawBlackPlasticStool(ctx, sx + 22, 201, 1.8);
    } else if (s === 7) {
      // Escena 7: Vista 2.5D de los Suegros vigilando y Sergio con ladrillos
      PixelArt.rect(ctx, 0, 48, this.W, 165, '#95d5b2');
      PixelArt.rect(ctx, 0, 213, this.W, 83, '#ddb892');
      PixelArt.drawSuegro(ctx, 150, 175, true, t > 1.5 ? 'watch' : 'warn', 0.35);
      PixelArt.drawSuegro(ctx, 205, 175, false, t > 1.5 ? 'watch' : 'warn', 0.35);
      PixelArt.drawSergio(ctx, 370, 232, 2.4, 'bricks', t * 8);
      PixelArt.drawEasterEggCouple(ctx, 545, 188, false, t);
    } else if (s === 8) {
      // Escena 8: Profe Gardin riéndose con exámenes 05 y apuntando a sus zapatos!
      PixelArt.rect(ctx, 0, 48, this.W, 248, '#2b3a4a');
      PixelArt.drawSergio(ctx, 185, 232, 2.5, 'idle', t * 5);
      PixelArt.drawProfeGardinBoss(ctx, 435, 205, t, t > 1.6 ? 1 : 0);
      PixelArt.text(ctx, '🎯 ¡AL ZAPATO!', 435, 265, 8, '#ffd43b', 'center');
    } else {
      // ============================================================
      // CINEMÁTICA ÉPICA ETAPA 9: ¡SERGIO SE SEPARA DE "EL DIABLO"
      // Y EL DIABLO SE ROBA A SU CASI NADA!
      // ============================================================
      const flash = (t > 1.15 && t < 1.45) || (t > 2.6 && t < 2.75);
      PixelArt.rect(ctx, 0, 48, this.W, 248, flash ? '#ffffff' : '#180614');
      PixelArt.rect(ctx, 0, 238, this.W, 58, '#2b091c');

      // Rayos rojos en el cielo
      if (!flash && Math.floor(t * 9) % 2 === 0) {
        PixelArt.rect(ctx, 315, 52, 6, 95, '#ff2a55');
        PixelArt.rect(ctx, 305, 115, 24, 6, '#ff2a55');
        PixelArt.rect(ctx, 322, 115, 6, 85, '#ffd43b');
      }

      if (t < 1.25) {
        // Fase 1: Sergio temblando rodeado de aura carmesí antes de dividirse!
        const shakeX = Math.sin(t * 55) * 5;
        PixelArt.rect(ctx, 292 + shakeX, 165, 56, 82, 'rgba(255, 30, 70, 0.42)');
        PixelArt.drawSergio(ctx, 320 + shakeX, 218, 2.8, 'hurt', t * 10);
        PixelArt.drawCasiNada(ctx, 505, 224, 2.3, t * 4);
        PixelArt.text(ctx, '¡ALGO OSCURO SALE DE SERGIO...!', 320, 82, 8, '#ffd43b', 'center');
      } else if (t < 2.8) {
        // Fase 2: ¡SEPARACIÓN ÉPICA! Sergio a la izquierda, EL DIABLO emerge hacia la derecha!
        const split = Math.min(115, (t - 1.25) * 95);
        PixelArt.drawSergio(ctx, 300 - split, 220, 2.7, 'idle', t * 6, false);
        PixelArt.drawElDiablo(ctx, 320 + split, 218, 2.7, 'punch', t, false);
        PixelArt.drawCasiNada(ctx, 515, 224, 2.3, t * 8);
        PixelArt.text(ctx, '¡¡NACE SU ALTER EGO: EL DIABLO!!', 320, 78, 9, '#ff3b5c', 'center');
      } else {
        // Fase 3: ¡EL DIABLO agarra a la Casi Nada y reta a Sergio estilo Street Fighter!
        PixelArt.drawSergio(ctx, 175, 220, 2.8, 'punch', t * 8, false);
        PixelArt.text(ctx, 'VS', 310, 165, 18, '#ffd43b', 'center');
        const escapeX = Math.min(470, 420 + Math.sin(t * 4) * 10);
        PixelArt.drawElDiablo(ctx, escapeX, 218, 2.8, 'idle', t, true);
        PixelArt.drawCasiNada(ctx, escapeX + 46, 220, 2.3, t * 10);
        PixelArt.panel(ctx, 315, 76, 305, 28, '#3b0012', '#ff3b5c');
        PixelArt.text(ctx, 'DIABLO: "¡ME LLEVO A TU CASI NADA!"', 467, 86, 6, '#ffffff', 'center');
      }
    }

    // Barras negras cinematográficas arriba y abajo (con muy poquito texto, directo al grano!)
    PixelArt.rect(ctx, 0, 0, this.W, 50, '#090b10');
    PixelArt.rect(ctx, 0, 294, this.W, 66, '#090b10');
    PixelArt.rect(ctx, 0, 48, this.W, 3, '#f5b942');
    PixelArt.rect(ctx, 0, 294, this.W, 3, '#f5b942');

    PixelArt.text(ctx, info.tag, 20, 18, 9, '#ffd43b');
    if (Math.floor(this.titleTimer * 3) % 2 === 0) {
      PixelArt.text(ctx, '[TOCA / ESPACIO = JUGAR ▶]', 620, 18, 7, '#38e54d', 'right');
    }

    PixelArt.text(ctx, info.caption, 320, 308, 7, '#ffffff', 'center');
    PixelArt.text(ctx, info.hint, 320, 332, 6, '#95d5b2', 'center');
  }

  renderStageClear(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#0f2419');
    PixelArt.panel(ctx, 70, 56, 500, 248, '#163626', '#38e54d');

    PixelArt.text(ctx, `¡ETAPA ${this.currentStageNum} COMPLETADA!`, 320, 82, 13, '#38e54d', 'center');
    PixelArt.drawSergio(ctx, 275, 162, 3, 'punch', this.titleTimer * 6);
    PixelArt.drawPalm(ctx, 385, 198);

    const nextLabel = this.currentStageNum < TOTAL_STAGES
      ? `SIGUIENTE CINEMÁTICA [TOCA / ESPACIO]`
      : 'VER FINAL ÉPICO [TOCA / ESPACIO]';

    PixelArt.panel(ctx, 130, 236, 380, 42, '#22543d', '#ffd43b');
    PixelArt.text(ctx, nextLabel, 320, 253, 8, '#ffffff', 'center');
  }

  renderGameOver(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#240b13');
    PixelArt.panel(ctx, 56, 52, 528, 256, '#1c0b14', '#ff3b5c');

    PixelArt.text(ctx, '¡CAÍSTE EN COMBATE!', 320, 78, 13, '#ff3b5c', 'center');
    PixelArt.drawSergio(ctx, 320, 142, 2.6, 'ko', 0);

    // Máximo 2 líneas cortitas de consejo
    const words = this.gameOverInfo.tip.split(' ');
    let l1 = '';
    let l2 = '';
    words.forEach((w) => {
      if ((l1 + ' ' + w).length < 54) l1 += (l1 ? ' ' : '') + w;
      else if ((l2 + ' ' + w).length < 54) l2 += (l2 ? ' ' : '') + w;
    });
    PixelArt.text(ctx, l1, 320, 188, 7, '#ffd43b', 'center');
    if (l2) PixelArt.text(ctx, l2, 320, 206, 7, '#ffffff', 'center');

    PixelArt.panel(ctx, 145, 238, 350, 44, '#421222', '#ffd43b');
    PixelArt.text(ctx, 'REINTENTAR [TOCA / ESPACIO]', 320, 256, 8, '#ffffff', 'center');
  }

  renderEnding(ctx) {
    PixelArt.rect(ctx, 0, 0, this.W, this.H, '#0d1f17');
    PixelArt.panel(ctx, 40, 22, 560, 316, '#153024', '#f5b942');

    PixelArt.text(ctx, '¡¡K.O. A EL DIABLO — SAGA SUPERADA!!', 320, 44, 11, '#38e54d', 'center');
    PixelArt.text(ctx, 'SERGIO MIRANDA MURRIETA VENCIÓ A SU ALTER EGO', 320, 68, 8, '#ffd43b', 'center');

    PixelArt.drawPalm(ctx, 115, 212);
    PixelArt.drawSergio(ctx, 240, 168, 3.0, 'punch', this.titleTimer * 6);
    PixelArt.drawElDiablo(ctx, 365, 174, 2.6, 'ko', 0, false);
    PixelArt.drawCasiNada(ctx, 475, 172, 2.5, this.titleTimer * 6);

    PixelArt.text(ctx, 'Derrotaste a El Diablo, compraste tu propio terreno', 320, 232, 7, '#ffffff', 'center');
    PixelArt.text(ctx, 'y bailaste pandilla selvática con dignidad al 100%.', 320, 252, 7, '#baffc4', 'center');

    PixelArt.panel(ctx, 155, 282, 330, 38, '#22543d', '#ffd43b');
    PixelArt.text(ctx, 'VOLVER AL INICIO [TOCA / ESPACIO]', 320, 297, 8, '#ffffff', 'center');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new FMRGame();
});
