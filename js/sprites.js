// ============================================================
// F.M.R. GAME - PIXEL ART SPRITE & IMMERSIVE GRAPHICAL HUD ENGINE
// ============================================================

const PixelArt = {
  rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  text(ctx, str, x, y, size = 10, color = '#ffffff', align = 'left', shadow = '#000000') {
    ctx.save();
    ctx.font = `${size}px "Press Start 2P", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    if (shadow) {
      ctx.fillStyle = shadow;
      ctx.fillText(str, Math.round(x + 2), Math.round(y + 2));
    }
    ctx.fillStyle = color;
    ctx.fillText(str, Math.round(x), Math.round(y));
    ctx.restore();
  },

  panel(ctx, x, y, w, h, bg = '#151124', border = '#f5b942') {
    this.rect(ctx, x + 4, y + 4, w, h, 'rgba(0,0,0,0.65)');
    this.rect(ctx, x, y, w, h, border);
    this.rect(ctx, x + 3, y + 3, w - 6, h - 6, bg);
  },

  // ------------------------------------------------------------
  // WIDGET PIXEL-ART ETAPA 1: CÁMARA ZOOM DEL BOLSILLO DE JEAN
  // Muestra gráficamente cómo el celular se sale y cómo la mano lo mete al bolsillo
  // ------------------------------------------------------------
  drawPocketWidget(ctx, x, y, slip, pushAnim, buzzing, timer) {
    ctx.save();
    const danger = slip > 0.68 || buzzing;
    this.panel(ctx, x, y, 132, 114, danger ? '#2d0b17' : '#13182b', danger ? '#ff3b5c' : '#6be2ff');
    this.text(ctx, 'BOLSILLO CAM', x + 66, y + 7, 7, '#ffd43b', 'center');

    // Fondo de tela de jean azul (pantalón de Sergio)
    const px = x + 16;
    const py = y + 22;
    this.rect(ctx, px, py, 100, 82, '#1f426e');
    // Textura denim pixelada
    for (let dx = 4; dx < 96; dx += 12) {
      this.rect(ctx, px + dx, py + 4, 2, 74, '#254e82');
    }

    // Cálculo de cuánto sobresale el celular (slip: 0 = bien guardado al fondo, 1 = saliéndose!)
    const shakeX = buzzing ? Math.sin(timer * 48) * 3 : (slip > 0.7 ? Math.sin(timer * 35) * 2 : 0);
    const phoneY = Math.round((py + 38) - slip * 36 + (pushAnim > 0 ? 10 : 0));
    const phoneX = Math.round(px + 28 + shakeX);

    // EL CELULAR PIXEL ART (antes de dibujar la tapa frontal del bolsillo para que se meta ADENTRO!)
    ctx.save();
    if (slip > 0.65) {
      ctx.translate(phoneX + 22, phoneY + 26);
      ctx.rotate((slip - 0.65) * 0.55);
      ctx.translate(-(phoneX + 22), -(phoneY + 26));
    }
    // Carcasa del teléfono
    this.rect(ctx, phoneX, phoneY, 44, 56, '#0d1017');
    this.rect(ctx, phoneX + 2, phoneY + 2, 40, 52, '#222836');
    // Pantalla iluminada
    const screenCol = buzzing ? '#ff4d88' : (slip > 0.68 ? '#ff595e' : '#56cfe1');
    this.rect(ctx, phoneX + 4, phoneY + 6, 36, 42, screenCol);
    // Auricular y notificación en pantalla
    this.rect(ctx, phoneX + 16, phoneY + 3, 12, 2, '#6c757d');
    this.rect(ctx, phoneX + 7, phoneY + 11, 30, 8, '#ffffff');
    if (buzzing) {
      this.text(ctx, 'BZZT!', phoneX + 22, phoneY + 23, 6, '#fff0f5', 'center', null);
    } else {
      this.rect(ctx, phoneX + 9, phoneY + 23, 22, 4, 'rgba(255,255,255,0.65)');
    }
    ctx.restore();

    // TAPA DELANTERA DEL BOLSILLO DE JEAN (cubre la mitad inferior del celular cuando está adentro!)
    const pocketTop = py + 44;
    this.rect(ctx, px + 8, pocketTop, 84, 38, '#2b598f');
    this.rect(ctx, px + 8, pocketTop, 84, 4, '#3a72b5'); // borde grueso del bolsillo
    // Costuras naranjas clásicas de jean
    for (let sx = 12; sx < 88; sx += 8) {
      this.rect(ctx, px + sx, pocketTop + 5, 4, 2, '#f59f00');
    }
    for (let sy = pocketTop + 6; sy < py + 78; sy += 7) {
      this.rect(ctx, px + 10, sy, 2, 4, '#f59f00');
      this.rect(ctx, px + 88, sy, 2, 4, '#f59f00');
    }
    // Remaches de cobre en las esquinas del bolsillo
    this.rect(ctx, px + 9, pocketTop + 1, 4, 4, '#e8985e');
    this.rect(ctx, px + 87, pocketTop + 1, 4, 4, '#e8985e');

    // MANO PIXEL-ART EMPUJANDO EL CELULAR AL BOLSILLO CUANDO EL JUGADOR HACE CLICK/TAP!
    if (pushAnim > 0) {
      const handY = phoneY - 12 + Math.round((1 - pushAnim / 0.22) * 10);
      // Manga negra + mano de Sergio empujando hacia abajo
      this.rect(ctx, phoneX + 8, handY - 10, 28, 8, '#191921');
      this.rect(ctx, phoneX + 6, handY - 2, 32, 11, '#d99b72');
      this.rect(ctx, phoneX + 10, handY + 8, 6, 4, '#c4875e');
      this.rect(ctx, phoneX + 19, handY + 8, 6, 4, '#c4875e');
      this.rect(ctx, phoneX + 28, handY + 8, 6, 4, '#c4875e');
    } else if (slip > 0.45 && Math.floor(timer * 6) % 2 === 0) {
      // Flechita indicando tocar para meter el cel
      this.text(ctx, '¡METE EL CEL!', x + 66, y + 96, 6, '#ffd43b', 'center');
    } else {
      this.text(ctx, 'h = 1.2 m', x + 66, y + 96, 6, '#a5d8ff', 'center');
    }

    ctx.restore();
  },

  // ------------------------------------------------------------
  // WIDGET PIXEL-ART ETAPA 2: BOLSA DE POLLO CALIENTE + PULMONES DE ESTAMINA
  // ------------------------------------------------------------
  drawPolloStatusWidgets(ctx, heatRatio, staminaRatio, exhausted, gapMeters, timer) {
    // 1. Mini-radar gráfico callejero (Sergio persiguiendo al Choro)
    this.panel(ctx, 10, 6, 360, 48, '#151126', '#f5b942');
    this.text(ctx, 'DISTANCIA AL CHORO:', 20, 13, 7, '#ffd43b');
    this.text(ctx, `${gapMeters.toFixed(1)}m`, 170, 12, 9, gapMeters <= 2.4 ? '#38e54d' : '#6be2ff');

    // Pista miniatura en pixel art
    this.rect(ctx, 20, 28, 336, 16, '#343846');
    for (let rx = 28; rx < 348; rx += 22) {
      this.rect(ctx, rx, 35, 10, 2, '#adb5bd');
    }
    const choroIconX = 330;
    const normGap = Math.min(1, Math.max(0, gapMeters / 18));
    const sergioIconX = Math.round(choroIconX - 18 - normGap * 275);
    // Mini cabeza de Sergio con lentes
    this.rect(ctx, sergioIconX, 29, 12, 12, '#d99b72');
    this.rect(ctx, sergioIconX, 27, 12, 4, '#141418');
    this.rect(ctx, sergioIconX + 5, 32, 7, 3, '#000000');
    // Mini cabeza del Choro + muslito de pollo
    this.rect(ctx, choroIconX, 29, 11, 12, '#282a30');
    this.rect(ctx, choroIconX + 11, 31, 7, 7, '#e07a22');

    // 2. Gráfico Pixel-Art del Pollo a la Brasa con vapor (se enfría con el tiempo!)
    this.panel(ctx, 378, 6, 122, 48, '#1d1424', heatRatio < 0.3 ? '#4dabf7' : '#ff9f1c');
    // Caja/bolsa + pollo dorado
    const bx = 390;
    const by = 24;
    this.rect(ctx, bx, by + 8, 28, 16, '#c78d4e');
    this.rect(ctx, bx + 3, by, 22, 12, heatRatio < 0.25 ? '#748ffc' : '#e07a22');
    this.rect(ctx, bx + 22, by - 3, 6, 5, '#fff3bf'); // huesito
    // Papas fritas asomando
    this.rect(ctx, bx + 29, by + 2, 12, 18, '#d62828');
    this.rect(ctx, bx + 30, by - 4, 3, 7, '#ffd43b');
    this.rect(ctx, bx + 34, by - 6, 3, 9, '#ffd43b');
    this.rect(ctx, bx + 38, by - 3, 3, 6, '#ffd43b');
    // Vapor pixelado si sigue caliente!
    if (heatRatio > 0.25) {
      const steamOff = Math.floor(timer * 5) % 4;
      this.rect(ctx, bx + 8, by - 7 - steamOff, 3, 5, 'rgba(255,255,255,0.75)');
      this.rect(ctx, bx + 16, by - 9 - steamOff, 3, 6, 'rgba(255,255,255,0.75)');
    }
    this.text(ctx, heatRatio > 0.3 ? 'CALIENTE' : '¡HELADO!', 442, 16, 6, heatRatio > 0.3 ? '#ffd43b' : '#74c0fc');
    this.text(ctx, `${Math.ceil(heatRatio * 100)}°`, 452, 30, 8, '#ffffff');

    // 3. Gráfico Pixel-Art de Aire / Estamina (Corazón/Pulmones de 90 kg)
    this.panel(ctx, 506, 6, 124, 48, exhausted ? '#3b0a14' : '#141e28', exhausted ? '#ff3b5c' : '#38e54d');
    this.text(ctx, exhausted ? '¡SIN AIRE!' : 'AIRE 90kg', 568, 12, 6, exhausted ? '#ff6b8b' : '#baffc4', 'center');
    // 5 rayos pixelados de estamina
    for (let i = 0; i < 5; i++) {
      const active = staminaRatio >= (i + 0.35) / 5;
      const lx = 518 + i * 20;
      const col = exhausted ? '#591926' : (active ? '#ffd43b' : '#2b3340');
      this.rect(ctx, lx + 4, 24, 6, 8, col);
      this.rect(ctx, lx + 1, 31, 10, 4, col);
      this.rect(ctx, lx + 3, 35, 5, 9, col);
    }
  },

  // ------------------------------------------------------------
  // WIDGET PIXEL-ART ETAPA 3: RAYOS X DEL ESTÓMAGO CON MAKIS Y CHICHA
  // ------------------------------------------------------------
  drawStomachWidget(ctx, x, y, fullRatio, nauseaRatio, timer) {
    this.panel(ctx, x, y, 124, 118, nauseaRatio > 0.75 ? '#36091c' : '#161129', '#c77dff');
    this.text(ctx, 'PANZA RAYOS-X', x + 62, y + 7, 6, '#e0aaff', 'center');

    // Silueta del estómago en pixel art
    const sx = x + 22;
    const sy = y + 22;
    this.rect(ctx, sx + 32, sy, 14, 14, '#3c2a4d'); // esófago
    this.rect(ctx, sx + 8, sy + 12, 64, 64, '#2a1d38');
    this.rect(ctx, sx + 4, sy + 20, 72, 48, '#2a1d38');

    // Nivel de chicha morada dentro del estómago (baja conforme vomita los 500 mm!)
    const liquidH = Math.round(Math.max(4, fullRatio * 58));
    const liquidTop = sy + 74 - liquidH;
    const wave = Math.round(Math.sin(timer * 7) * 2);
    this.rect(ctx, sx + 10, liquidTop + wave, 60, liquidH - wave, '#7b1fa2');
    this.rect(ctx, sx + 10, liquidTop + wave, 60, 5, '#ba68c8');

    // Rollitos de Maki flotando dentro de la chicha morada!
    const makisLeft = Math.ceil(fullRatio * 5);
    for (let m = 0; m < makisLeft; m++) {
      const mx = sx + 14 + (m % 3) * 18;
      const my = Math.min(sy + 62, liquidTop + 8 + Math.floor(m / 3) * 16 + wave);
      this.rect(ctx, mx, my, 12, 10, '#11161a');      // alga nori
      this.rect(ctx, mx + 2, my + 2, 8, 6, '#ffffff'); // arroz
      this.rect(ctx, mx + 4, my + 3, 4, 4, '#ff7b00'); // relleno salmón
    }

    // Medidor de ahogo / náusea abajo
    this.text(ctx, 'PRESIÓN:', x + 12, y + 98, 6, '#ffb3c6');
    this.rect(ctx, x + 64, y + 97, 48, 8, '#2b1938');
    this.rect(ctx, x + 64, y + 97, Math.round(48 * Math.min(1, nauseaRatio)), 8, nauseaRatio > 0.7 ? '#ff3b5c' : '#38e54d');
  },

  // ------------------------------------------------------------
  // SERGIO ENCORVADO EN EL POSTE CON BOCA ABIERTA EXACTA
  // Devuelve { mouthX, mouthY } para que la chicha salga DIRECTO de su boca!
  // ------------------------------------------------------------
  drawSergioAtPost(ctx, x, y, scale = 3, vomiting = false, cheekPuff = 0) {
    ctx.save();
    const p = scale;
    const bx = Math.round(x);
    const by = Math.round(y);

    // Zapatillas y Jeans
    this.rect(ctx, bx - 5 * p, by + 13 * p, 5 * p, 3 * p, '#151515');
    this.rect(ctx, bx + 0 * p, by + 13 * p, 5 * p, 3 * p, '#151515');
    this.rect(ctx, bx - 5 * p, by + 15 * p, 5 * p, 1 * p, '#eeeeee');
    this.rect(ctx, bx - 4 * p, by + 5 * p, 4 * p, 8 * p, '#2b598f');
    this.rect(ctx, bx + 0 * p, by + 5 * p, 4 * p, 8 * p, '#234975');

    // Torso Maceta inclinado hacia adelante (polo negro)
    this.rect(ctx, bx - 5 * p, by - 4 * p, 12 * p, 9 * p, '#191921');
    // Mano agarrándose la panza llena de makis
    this.rect(ctx, bx + 1 * p, by + 1 * p, 5 * p, 3 * p, '#d99b72');

    // Cabeza inclinada hacia el poste amarillo
    const hx = bx + 4 * p;
    const hy = by - 10 * p;
    this.rect(ctx, hx, hy, 8 * p, 8 * p, '#d99b72');

    // Cachetes inflados morados cuando está aguantando las ganas!
    if (cheekPuff > 0 && !vomiting) {
      this.rect(ctx, hx + 4 * p, hy + 4 * p, 5 * p, 4 * p, '#b57ba6');
    }

    // Cabello negro corto
    this.rect(ctx, hx - 1 * p, hy - 2 * p, 9 * p, 3 * p, '#141418');
    // Lentes negros de montura gruesa
    this.rect(ctx, hx + 3 * p, hy + 2 * p, 5 * p, 3 * p, '#09090c');
    this.rect(ctx, hx + 4 * p, hy + 3 * p, 2 * p, 1 * p, '#a8e6ff');

    // BOCA DE SERGIO: si está vomitando abre la mandíbula y de ahí mismo nace el chorro morado!
    const mouthX = hx + 8 * p;
    const mouthY = hy + 6 * p;
    if (vomiting) {
      // Mandíbula abierta + interior morado de chicha
      this.rect(ctx, hx + 5 * p, hy + 5 * p, 4 * p, 4 * p, '#3c096c');
      this.rect(ctx, hx + 6 * p, hy + 5 * p, 3 * p, 3 * p, '#7b2cbf');
    } else {
      // Boca apretada aguantando
      this.rect(ctx, hx + 6 * p, hy + 6 * p, 2 * p, 1 * p, '#4a154b');
    }

    ctx.restore();
    return { mouthX, mouthY };
  },

  // Protagonist general: SERGIO MIRANDA MURRIETA
  drawSergio(ctx, x, y, scale = 2, state = 'idle', frame = 0, flip = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    const p = scale;

    if (state === 'ko') {
      // Derribado en el piso estilo Street Fighter!
      this.rect(ctx, -16 * p, 10 * p, 30 * p, 6 * p, '#191921');
      this.rect(ctx, -18 * p, 11 * p, 10 * p, 5 * p, '#2b598f');
      this.rect(ctx, 10 * p, 8 * p, 8 * p, 7 * p, '#d99b72');
      this.rect(ctx, 12 * p, 9 * p, 5 * p, 3 * p, '#0b0b0e');
      ctx.restore();
      return;
    }

    if (state === 'tackle') {
      this.rect(ctx, -14 * p, 2 * p, 8 * p, 4 * p, '#2b598f');
      this.rect(ctx, -16 * p, 3 * p, 3 * p, 3 * p, '#111111');
      this.rect(ctx, -6 * p, 0, 11 * p, 7 * p, '#18181f');
      this.rect(ctx, 5 * p, 1 * p, 7 * p, 3 * p, '#d99b72');
      this.rect(ctx, 2 * p, -6 * p, 7 * p, 7 * p, '#d99b72');
      this.rect(ctx, 1 * p, -8 * p, 8 * p, 3 * p, '#141418');
      this.rect(ctx, 5 * p, -4 * p, 5 * p, 3 * p, '#0a0a0d');
      this.rect(ctx, 6 * p, -3 * p, 2 * p, 1 * p, '#ffffff');
      ctx.restore();
      return;
    }

    const bob = (state === 'run' || state === 'walk' || state === 'bricks' || state === 'cement')
      ? (Math.floor(frame) % 2 === 0 ? -1 * p : 0)
      : 0;
    const legSwing = (state === 'run' || state === 'walk' || state === 'bricks' || state === 'cement')
      ? (Math.floor(frame) % 2 === 0 ? 2 * p : -2 * p)
      : 0;

    // Zapatillas y Patada Street Fighter
    if (state === 'kick') {
      this.rect(ctx, -4 * p, 6 * p, 4 * p, 8 * p, '#2b598f');
      this.rect(ctx, -4 * p, 13 * p, 5 * p, 3 * p, '#151515');
      // Pierna estirada lanzando patada alta!
      this.rect(ctx, 2 * p, 2 * p, 11 * p, 4 * p, '#234975');
      this.rect(ctx, 12 * p, 1 * p, 5 * p, 4 * p, '#f0f0f0');
    } else {
      this.rect(ctx, -5 * p + legSwing, 13 * p, 4 * p, 3 * p, '#151515');
      this.rect(ctx, 1 * p - legSwing, 13 * p, 4 * p, 3 * p, '#151515');
      this.rect(ctx, -5 * p + legSwing, 15 * p, 4 * p, 1 * p, '#f0f0f0');
      this.rect(ctx, 1 * p - legSwing, 15 * p, 4 * p, 1 * p, '#f0f0f0');
      this.rect(ctx, -4 * p + legSwing * 0.5, 6 * p, 4 * p, 7 * p, '#2b598f');
      this.rect(ctx, 0 * p - legSwing * 0.5, 6 * p, 4 * p, 7 * p, '#234975');
    }

    // Polo negro "Maceta"
    this.rect(ctx, -6 * p, -4 * p + bob, 12 * p, 10 * p, state === 'hurt' ? '#7a1c2e' : '#191921');
    this.rect(ctx, -7 * p, -3 * p + bob, 2 * p, 4 * p, '#191921');
    this.rect(ctx, 5 * p, -3 * p + bob, 2 * p, 4 * p, '#191921');

    // Brazos según estado de combate o carga
    if (state === 'punch') {
      this.rect(ctx, -7 * p, 0, 2 * p, 5 * p, '#d99b72');
      this.rect(ctx, 5 * p, -2 * p, 11 * p, 4 * p, '#d99b72');
      this.rect(ctx, 14 * p, -3 * p, 5 * p, 5 * p, '#ffd43b'); // destello de puño!
    } else if (state === 'hadouken') {
      this.rect(ctx, 4 * p, -2 * p, 10 * p, 5 * p, '#d99b72');
      this.rect(ctx, 13 * p, -4 * p, 6 * p, 8 * p, '#c77dff');
    } else if (state === 'block') {
      this.rect(ctx, 3 * p, -7 * p, 4 * p, 10 * p, '#d99b72');
      this.rect(ctx, 7 * p, -8 * p, 2 * p, 12 * p, '#6be2ff'); // escudo guardia
    } else {
      const armOffset = state === 'run' ? -legSwing : 0;
      this.rect(ctx, -7 * p, 1 * p + bob + armOffset * 0.5, 2 * p, 5 * p, '#d99b72');
      this.rect(ctx, 5 * p, 1 * p + bob - armOffset * 0.5, 2 * p, 5 * p, '#d99b72');
    }

    if (state === 'bricks') {
      this.rect(ctx, 3 * p, -1 * p + bob, 7 * p, 4 * p, '#b84a27');
      this.rect(ctx, 4 * p, -3 * p + bob, 6 * p, 3 * p, '#cf5934');
    } else if (state === 'cement') {
      // Balde gris con mezcla de cemento fresca!
      this.rect(ctx, 3 * p, -2 * p + bob, 7 * p, 7 * p, '#6c757d');
      this.rect(ctx, 4 * p, -3 * p + bob, 5 * p, 2 * p, '#adb5bd');
    } else if (state === 'blueprint') {
      this.rect(ctx, 4 * p, -2 * p + bob, 5 * p, 7 * p, '#dceeff');
      this.rect(ctx, 5 * p, -1 * p + bob, 3 * p, 5 * p, '#4b86c9');
    }

    // Cabeza + Pelo + Lentes negros gruesos
    this.rect(ctx, -4 * p, -12 * p + bob, 8 * p, 8 * p, '#d99b72');
    this.rect(ctx, -5 * p, -15 * p + bob, 10 * p, 4 * p, '#141418');
    this.rect(ctx, -4 * p, -16 * p + bob, 6 * p, 1 * p, '#141418');
    this.rect(ctx, -3 * p, -10 * p + bob, 4 * p, 3 * p, '#0b0b0e');
    this.rect(ctx, 1 * p, -10 * p + bob, 4 * p, 3 * p, '#0b0b0e');
    this.rect(ctx, 0 * p, -9 * p + bob, 1 * p, 1 * p, '#0b0b0e');
    this.rect(ctx, -2 * p, -9 * p + bob, 2 * p, 1 * p, '#bfe9ff');
    this.rect(ctx, 2 * p, -9 * p + bob, 2 * p, 1 * p, '#bfe9ff');

    if (state === 'run') {
      this.rect(ctx, 0 * p, -6 * p + bob, 3 * p, 2 * p, '#591414');
    } else {
      this.rect(ctx, -1 * p, -6 * p + bob, 3 * p, 1 * p, '#6e3d28');
    }

    ctx.restore();
  },

  // Sergio en Moto (Tingo María)
  drawSergioMoto(ctx, x, y, pocketSlip = 0, wheelFrame = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    const vibe = wheelFrame % 2 === 0 ? -1 : 0;

    this.rect(ctx, -28 * p, 15 * p, 56 * p, 4 * p, 'rgba(0,0,0,0.4)');

    const drawWheel = (wx, wy) => {
      this.rect(ctx, wx - 7 * p, wy - 7 * p, 14 * p, 14 * p, '#1a1a1f');
      this.rect(ctx, wx - 4 * p, wy - 4 * p, 8 * p, 8 * p, '#6e7380');
      if (wheelFrame % 2 === 0) {
        this.rect(ctx, wx - 1 * p, wy - 6 * p, 2 * p, 12 * p, '#aeb5c4');
      } else {
        this.rect(ctx, wx - 6 * p, wy - 1 * p, 12 * p, 2 * p, '#aeb5c4');
      }
    };
    drawWheel(-17 * p, 10 * p);
    drawWheel(18 * p, 10 * p);

    this.rect(ctx, -24 * p, 7 * p + vibe, 14 * p, 3 * p, '#8f96a3');
    this.rect(ctx, -14 * p, 1 * p + vibe, 3 * p, 8 * p, '#d92b2b');
    this.rect(ctx, -18 * p, 0 * p + vibe, 34 * p, 7 * p, '#23252b');
    this.rect(ctx, 2 * p, -4 * p + vibe, 13 * p, 6 * p, '#323640');
    this.rect(ctx, 13 * p, -8 * p + vibe, 4 * p, 16 * p, '#7e8594');
    this.rect(ctx, 17 * p, -6 * p + vibe, 4 * p, 5 * p, '#ffe875');

    // Pantalón y celular asomando del bolsillo en el propio sprite de la moto!
    this.rect(ctx, -7 * p, -1 * p + vibe, 11 * p, 7 * p, '#2b598f');
    this.rect(ctx, -2 * p, 4 * p + vibe, 5 * p, 7 * p, '#224670');
    const phoneRise = Math.round(pocketSlip * 12 * p);
    this.rect(ctx, -9 * p, (-2 * p + vibe) - phoneRise, 5 * p, 8 * p, '#111622');
    this.rect(ctx, -8 * p, (-1 * p + vibe) - phoneRise, 3 * p, 6 * p, pocketSlip > 0.65 ? '#ff4d6d' : '#6be2ff');

    this.rect(ctx, -9 * p, -13 * p + vibe, 12 * p, 12 * p, '#17171f');
    this.rect(ctx, 2 * p, -10 * p + vibe, 12 * p, 3 * p, '#d99b72');

    this.rect(ctx, -6 * p, -21 * p + vibe, 8 * p, 8 * p, '#d99b72');
    this.rect(ctx, -7 * p, -24 * p + vibe, 9 * p, 4 * p, '#141418');
    this.rect(ctx, -2 * p, -19 * p + vibe, 5 * p, 3 * p, '#0a0a0e');
    this.rect(ctx, -1 * p, -18 * p + vibe, 2 * p, 1 * p, '#c4eeff');

    ctx.restore();
  },

  drawThief(ctx, x, y, frame = 0, sprinting = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    const leg = Math.floor(frame) % 2 === 0 ? 3 * p : -3 * p;
    const bob = Math.floor(frame) % 2 === 0 ? -1 * p : 0;

    if (sprinting) {
      // Líneas de velocidad cuando el choro mete turbo!
      this.rect(ctx, -16 * p, -4 * p, 8 * p, 2 * p, '#ff4d6d');
      this.rect(ctx, -14 * p, 2 * p, 7 * p, 2 * p, '#ffd43b');
    }

    this.rect(ctx, -4 * p + leg, 6 * p, 4 * p, 7 * p, '#363b42');
    this.rect(ctx, 0 * p - leg, 6 * p, 4 * p, 7 * p, '#292d33');
    this.rect(ctx, -4 * p + leg, 13 * p, 5 * p, 2 * p, '#111');
    this.rect(ctx, 0 * p - leg, 13 * p, 5 * p, 2 * p, '#111');

    this.rect(ctx, -5 * p, -4 * p + bob, 10 * p, 10 * p, '#282a30');
    this.rect(ctx, -3 * p, -11 * p + bob, 7 * p, 7 * p, '#cfa07a');
    this.rect(ctx, -4 * p, -13 * p + bob, 9 * p, 3 * p, '#1b1d21');
    this.rect(ctx, 3 * p, -11 * p + bob, 4 * p, 1 * p, '#1b1d21');
    this.rect(ctx, -2 * p, -9 * p + bob, 2 * p, 2 * p, '#ffffff');
    this.rect(ctx, -2 * p, -9 * p + bob, 1 * p, 1 * p, '#000000');

    // Bolsa del Pollo a la Brasa
    this.rect(ctx, 3 * p, -3 * p + bob, 7 * p, 8 * p, '#c78d4e');
    this.rect(ctx, 4 * p, -6 * p + bob, 5 * p, 4 * p, '#e07a22');
    this.rect(ctx, 8 * p, -7 * p + bob, 2 * p, 2 * p, '#fff3d1');

    ctx.restore();
  },

  drawMototaxi(ctx, x, y, blinking = false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    this.rect(ctx, -14 * p, -12 * p, 26 * p, 4 * p, '#e8f1f5');
    this.rect(ctx, -13 * p, -8 * p, 24 * p, 14 * p, '#1b6ca8');
    this.rect(ctx, -9 * p, -6 * p, 14 * p, 6 * p, '#8ad7ff');
    this.rect(ctx, -12 * p, 5 * p, 6 * p, 6 * p, '#181818');
    this.rect(ctx, 8 * p, 5 * p, 6 * p, 6 * p, '#181818');
    if (blinking) {
      this.rect(ctx, -15 * p, -2 * p, 3 * p, 4 * p, '#ffd43b');
    }
    ctx.restore();
  },

  drawPalm(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    this.rect(ctx, -2 * p, -22 * p, 4 * p, 24 * p, '#7d5a3c');
    this.rect(ctx, -1 * p, -22 * p, 2 * p, 24 * p, '#966d49');
    this.rect(ctx, -14 * p, -26 * p, 28 * p, 5 * p, '#2b8a3e');
    this.rect(ctx, -10 * p, -30 * p, 20 * p, 4 * p, '#37b24d');
    this.rect(ctx, -16 * p, -22 * p, 7 * p, 4 * p, '#237032');
    this.rect(ctx, 9 * p, -22 * p, 7 * p, 4 * p, '#237032');
    ctx.restore();
  },

  // Vecina / Serenazgo pasando frente al semáforo en Etapa 3
  drawInspector(ctx, x, y, frame) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    const step = Math.floor(frame) % 2 === 0 ? 2 * p : -2 * p;
    this.rect(ctx, -3 * p + step, 6 * p, 3 * p, 7 * p, '#1d3557');
    this.rect(ctx, 1 * p - step, 6 * p, 3 * p, 7 * p, '#1d3557');
    this.rect(ctx, -5 * p, -4 * p, 10 * p, 10 * p, '#2a9d8f'); // chaleco serenazgo
    this.rect(ctx, -5 * p, 0, 10 * p, 2 * p, '#ffd43b');        // cinta reflectiva
    this.rect(ctx, -3 * p, -10 * p, 6 * p, 6 * p, '#e0ac8b');
    this.rect(ctx, -4 * p, -12 * p, 8 * p, 3 * p, '#1d3557');   // gorra
    this.panel(ctx, -46, -42, 92, 16, '#3b0a14', '#ffd43b');
    this.text(ctx, '¡SERENAZGO!', 0, -38, 6, '#ffd43b', 'center');
    ctx.restore();
  },

  // Perro guardián de los suegros en Etapa 4
  drawGuardDog(ctx, x, y, frame, flip, barking) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    const p = 2;
    const leg = Math.floor(frame) % 2 === 0 ? 2 : -2;
    this.rect(ctx, -6 * p, -3 * p, 12 * p, 6 * p, '#8b5e34');
    this.rect(ctx, 4 * p, -7 * p, 6 * p, 6 * p, '#a47148');
    this.rect(ctx, 8 * p, -5 * p, 3 * p, 3 * p, '#1a1a1a');
    this.rect(ctx, -5 * p + leg, 3 * p, 3 * p, 4 * p, '#6f4518');
    this.rect(ctx, 3 * p - leg, 3 * p, 3 * p, 4 * p, '#6f4518');
    if (barking) {
      this.text(ctx, '¡GUAU!', 0, -24, 6, '#ff3b5c', 'center');
    }
    ctx.restore();
  },

  drawSuegro(ctx, x, y, isFemale, alertState, dirAngle) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;

    if (alertState === 'watch') {
      ctx.save();
      ctx.rotate(dirAngle);
      ctx.fillStyle = 'rgba(255, 50, 70, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 195, -0.46, 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 80, 90, 0.78)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else if (alertState === 'warn') {
      ctx.save();
      ctx.rotate(dirAngle);
      ctx.fillStyle = 'rgba(255, 215, 60, 0.15)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 195, -0.46, 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    this.rect(ctx, -7 * p, -4 * p, 14 * p, 12 * p, '#e6ebf0');
    this.rect(ctx, -4 * p, 5 * p, 3 * p, 5 * p, isFemale ? '#4a5d8a' : '#5c5346');
    this.rect(ctx, 1 * p, 5 * p, 3 * p, 5 * p, isFemale ? '#4a5d8a' : '#5c5346');
    this.rect(ctx, -5 * p, -3 * p, 10 * p, 8 * p, isFemale ? '#d96b98' : '#7b8c69');
    this.rect(ctx, -4 * p, -10 * p, 8 * p, 7 * p, '#d9a482');
    this.rect(ctx, -5 * p, -12 * p, 10 * p, 3 * p, '#aeb5bd');
    this.rect(ctx, 5 * p, -2 * p, 3 * p, 4 * p, '#ffca3a');

    if (alertState === 'warn') {
      this.panel(ctx, -10, -42, 22, 18, '#2b2200', '#ffd43b');
      this.text(ctx, '?', 1, -39, 10, '#ffd43b', 'center');
    } else if (alertState === 'watch') {
      this.panel(ctx, -10, -44, 22, 18, '#3b0008', '#ff3b5c');
      this.text(ctx, '!', 1, -41, 10, '#ff3b5c', 'center');
    }

    ctx.restore();
  },

  // Easter Egg: "Casi Nada" & PROFE GARDIN besándose detrás de los arbustos!
  drawEasterEggCouple(ctx, x, y, discovered, timer) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = 2;
    const kissOffset = discovered ? 4 * p : (Math.sin(timer * 5) > 0 ? 0 : 1 * p);

    // Chica ("Casi Nada")
    this.rect(ctx, -10 * p - kissOffset, -2 * p, 8 * p, 9 * p, '#9d75cb');
    this.rect(ctx, -9 * p - kissOffset, 7 * p, 7 * p, 6 * p, '#2b4c7e');
    this.rect(ctx, -9 * p - kissOffset, -9 * p, 7 * p, 7 * p, '#e0ac8b');
    this.rect(ctx, -11 * p - kissOffset, -11 * p, 8 * p, 9 * p, '#5c3a21');

    // PROFE GARDIN (saco gris, lentes y fólder académico)
    this.rect(ctx, 0 * p + kissOffset, -3 * p, 9 * p, 10 * p, '#5f6775');
    this.rect(ctx, 3 * p + kissOffset, -2 * p, 3 * p, 7 * p, '#eceff4');
    this.rect(ctx, 1 * p + kissOffset, 7 * p, 7 * p, 6 * p, '#2b303a');
    this.rect(ctx, 0 * p + kissOffset, -10 * p, 7 * p, 7 * p, '#dfb195');
    this.rect(ctx, 0 * p + kissOffset, -12 * p, 8 * p, 3 * p, '#4a3525');
    this.rect(ctx, -1 * p + kissOffset, -8 * p, 4 * p, 2 * p, '#111');
    this.rect(ctx, 6 * p + kissOffset, 1 * p, 5 * p, 6 * p, '#8c5832');

    const hY = -28 - ((timer * 22) % 18);
    this.text(ctx, '♥', 0, hY, 9, '#ff4d88', 'center');

    if (discovered) {
      this.panel(ctx, -76, -50, 152, 20, '#290918', '#ff4d88');
      this.text(ctx, '¡PROFE GARDIN!', 0, -45, 7, '#ffb3cc', 'center');
    }

    ctx.restore();
  },

  // ------------------------------------------------------------
  // BANQUITO REDONDO DE PLÁSTICO NEGRO (Idéntico a la foto subida!)
  // Con textura punteada circular arriba, huequito central, 4 patas y aro inferior
  // ------------------------------------------------------------
  drawBlackPlasticStool(ctx, x, y, scale = 1.6) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = scale;

    // Sombra en el piso
    this.rect(ctx, -9 * p, 9 * p, 18 * p, 3 * p, 'rgba(0,0,0,0.38)');

    // Patas traseras anguladas
    this.rect(ctx, -6 * p, -2 * p, 2 * p, 10 * p, '#141518');
    this.rect(ctx, 4 * p, -2 * p, 2 * p, 10 * p, '#141518');

    // Aro plástico inferior de refuerzo (característico del banquito negro!)
    this.rect(ctx, -7 * p, 4 * p, 14 * p, 2 * p, '#1b1d21');
    this.rect(ctx, -6 * p, 4 * p, 12 * p, 1 * p, '#343840');

    // Patas delanteras con brillo plástico vertical
    this.rect(ctx, -8 * p, -2 * p, 3 * p, 12 * p, '#101114');
    this.rect(ctx, -7 * p, -1 * p, 1 * p, 10 * p, '#404550'); // brillo
    this.rect(ctx, 5 * p, -2 * p, 3 * p, 12 * p, '#101114');
    this.rect(ctx, 6 * p, -1 * p, 1 * p, 10 * p, '#404550');  // brillo

    // Faldón cilíndrico del asiento
    this.rect(ctx, -8 * p, -5 * p, 16 * p, 4 * p, '#16181d');
    this.rect(ctx, -7 * p, -4 * p, 6 * p, 1 * p, '#495057');

    // Tapa superior redonda con textura antideslizante gris y huequito central!
    this.rect(ctx, -7 * p, -8 * p, 14 * p, 4 * p, '#252830');
    this.rect(ctx, -5 * p, -9 * p, 10 * p, 5 * p, '#343a40');
    // Textura de puntitos grises + agujero negro al centro
    this.rect(ctx, -4 * p, -7 * p, 2 * p, 1 * p, '#6c757d');
    this.rect(ctx, 2 * p, -7 * p, 2 * p, 1 * p, '#6c757d');
    this.rect(ctx, -3 * p, -5 * p, 2 * p, 1 * p, '#6c757d');
    this.rect(ctx, 1 * p, -5 * p, 2 * p, 1 * p, '#6c757d');
    this.rect(ctx, -1 * p, -7 * p, 2 * p, 2 * p, '#090a0c'); // huequito central

    ctx.restore();
  },

  // Botella de vidrio verde de trago (Etapa 5)
  drawGlassBottle(ctx, x, y, scale = 2) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = scale;
    // Cuerpo de vidrio verde brillante
    this.rect(ctx, -3 * p, -4 * p, 6 * p, 11 * p, '#1b7a38');
    this.rect(ctx, -2 * p, -3 * p, 1 * p, 9 * p, '#69db7c'); // reflejo del vidrio
    // Cuello y pico dorado
    this.rect(ctx, -1.5 * p, -9 * p, 3 * p, 5 * p, '#2b9348');
    this.rect(ctx, -1.5 * p, -11 * p, 3 * p, 2 * p, '#ffd43b');
    // Etiqueta blanca/roja de trago
    this.rect(ctx, -3 * p, -1 * p, 6 * p, 4 * p, '#f8f9fa');
    this.rect(ctx, -2 * p, 0, 4 * p, 2 * p, '#d62828');
    ctx.restore();
  },

  // Comprobante morado Pixel-Art de YAPE (Etapa 5)
  drawYapeCard(ctx, x, y, amount, sender) {
    this.panel(ctx, x, y, 174, 68, '#5a189a', '#00f5d4');
    this.text(ctx, '¡YAPE RECIBIDO!', x + 87, y + 9, 7, '#00f5d4', 'center');
    this.text(ctx, `S/ ${amount.toFixed(2)}`, x + 87, y + 25, 11, '#ffffff', 'center');
    this.text(ctx, `De: ${sender}`, x + 87, y + 46, 6, '#e0aaff', 'center');
  },

  // Publicación viral del Grupo de Facebook Universitario (Etapa 4)
  drawFacebookPostModal(ctx, x, y, timer) {
    this.panel(ctx, x, y, 420, 208, '#f0f2f5', '#1877f2');
    // Barra azul clásica de Facebook
    this.rect(ctx, x + 3, y + 3, 414, 28, '#1877f2');
    this.text(ctx, 'f  GRUPO: CONFESIONES Y MEMES UNI', x + 14, y + 12, 8, '#ffffff', 'left', null);

    // Autor del post
    this.rect(ctx, x + 14, y + 38, 18, 18, '#3b5998');
    this.text(ctx, 'Compañero Sapo Anónimo • Hace 1 min', x + 38, y + 43, 6, '#1c1e21', 'left', null);
    this.text(ctx, '"JAJAJA miren a Sergio llenando su álbum del', x + 14, y + 62, 7, '#111111', 'left', null);
    this.text(ctx, 'Mundial en plena clase en vez de atender 💀⚽"', x + 14, y + 76, 7, '#111111', 'left', null);

    // Foto tomada a escondidas dentro del post!
    this.rect(ctx, x + 55, y + 92, 310, 76, '#2b303a');
    this.rect(ctx, x + 95, y + 136, 230, 30, '#8d5524'); // carpeta
    // Álbum abierto sobre la carpeta en la foto
    this.rect(ctx, x + 175, y + 126, 64, 24, '#ffd43b');
    this.rect(ctx, x + 178, y + 128, 28, 20, '#ffffff');
    this.rect(ctx, x + 208, y + 128, 28, 20, '#ffffff');
    this.drawSergio(ctx, x + 150, y + 134, 1.6, 'idle', timer * 4);
    this.text(ctx, '📸 FOTO INFRAGANTI', x + 255, y + 104, 6, '#ff4d6d', 'center');

    // Reacciones Me divierte / Me gusta
    this.rect(ctx, x + 14, y + 176, 392, 22, '#e4e6eb');
    const likes = 1240 + Math.floor((timer * 35) % 180);
    this.text(ctx, `😆👍 ${likes} Me divierte  •  342 comentarios`, x + 210, y + 183, 7, '#1877f2', 'center', null);
  },

  // PROFE GARDIN JEFE FINAL (Etapa 8 - Duelo de Tiro al Pie!)
  // Devuelve las cajas exactas de sus dos pies/zapatos y su fólder escudo!
  drawProfeGardinBoss(ctx, x, y, frame, hopTimer) {
    ctx.save();
    const bx = Math.round(x);
    const by = Math.round(y - (hopTimer > 0 ? Math.abs(Math.sin(frame * 14)) * 18 : 0));
    const p = 2.5;
    const stride = hopTimer > 0 ? 0 : (Math.floor(frame * 6) % 2 === 0 ? 4 * p : -4 * p);

    // Sombra
    this.rect(ctx, bx - 14 * p, y + 18 * p, 28 * p, 3 * p, 'rgba(0,0,0,0.38)');

    // Piernas de pantalón de vestir
    this.rect(ctx, bx - 6 * p + stride * 0.4, by + 6 * p, 5 * p, 9 * p, '#2b303a');
    this.rect(ctx, bx + 1 * p - stride * 0.4, by + 6 * p, 5 * p, 9 * p, '#22262e');

    // ¡ZAPATOS MOCASINES DEL PROFE GARDIN (EL OBJETIVO A DISPARAR EN EL PIE)!
    const foot1X = bx - 8 * p + stride * 0.5;
    const foot1Y = by + 14 * p - (hopTimer > 0 ? 8 : 0);
    const foot2X = bx + 1 * p - stride * 0.5;
    const foot2Y = by + 14 * p;

    const shoeCol = hopTimer > 0 ? '#9c27b0' : '#4a2511'; // se tiñen de chicha/pintura al darle!
    this.rect(ctx, foot1X, foot1Y, 8 * p, 4 * p, shoeCol);
    this.rect(ctx, foot1X - 1, foot1Y - 1, 8 * p + 2, 2, '#ffd43b'); // brillo del zapato
    this.rect(ctx, foot2X, foot2Y, 8 * p, 4 * p, shoeCol);
    this.rect(ctx, foot2X - 1, foot2Y - 1, 8 * p + 2, 2, '#ffd43b');

    // Saco de catedrático y camisa
    this.rect(ctx, bx - 7 * p, by - 5 * p, 14 * p, 12 * p, '#5f6775');
    this.rect(ctx, bx - 2 * p, by - 4 * p, 4 * p, 10 * p, '#eceff4');
    this.rect(ctx, bx - 1 * p, by - 3 * p, 2 * p, 8 * p, '#9e2a2b'); // corbata

    // Fólder académico que usa como escudo a la altura del pecho!
    const folderX = bx + 4 * p;
    const folderY = by - 2 * p;
    this.rect(ctx, folderX, folderY, 8 * p, 9 * p, '#8c5832');
    this.rect(ctx, folderX + 2, folderY + 2, 8 * p - 4, 5 * p, '#f8f9fa');

    // Cabeza + Lentes del Profe Gardin
    this.rect(ctx, bx - 5 * p, by - 13 * p, 10 * p, 8 * p, '#dfb195');
    this.rect(ctx, bx - 6 * p, by - 16 * p, 12 * p, 4 * p, '#4a3525');
    this.rect(ctx, bx - 4 * p, by - 11 * p, 4 * p, 2 * p, '#111111');
    this.rect(ctx, bx + 1 * p, by - 11 * p, 4 * p, 2 * p, '#111111');

    if (hopTimer > 0) {
      this.panel(ctx, bx - 68, by - 64, 136, 20, '#3b0014', '#ff4d88');
      this.text(ctx, '¡¡AY MI PIE!! ¡MI MOCASÍN!', bx, by - 59, 6, '#ffd43b', 'center');
    }

    ctx.restore();

    return {
      feetBox: {
        x: Math.min(foot1X, foot2X) - 6,
        y: Math.min(foot1Y, foot2Y) - 6,
        w: Math.abs(foot2X - foot1X) + 8 * p + 12,
        h: 4 * p + 14
      },
      folderBox: {
        x: folderX - 4,
        y: folderY - 4,
        w: 8 * p + 8,
        h: 9 * p + 8
      }
    };
  },

  // Chica "Casi Nada" independiente para cinemáticas y Boss Final
  drawCasiNada(ctx, x, y, scale = 2, frame = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const p = scale;
    const bob = Math.floor(frame) % 2 === 0 ? -1 : 0;
    this.rect(ctx, -4 * p, 6 * p, 3 * p, 7 * p, '#2b4c7e');
    this.rect(ctx, 1 * p, 6 * p, 3 * p, 7 * p, '#2b4c7e');
    this.rect(ctx, -5 * p, -3 * p + bob, 10 * p, 9 * p, '#9d75cb');
    this.rect(ctx, -4 * p, -10 * p + bob, 8 * p, 7 * p, '#e0ac8b');
    this.rect(ctx, -6 * p, -12 * p + bob, 11 * p, 9 * p, '#5c3a21');
    this.rect(ctx, -3 * p, -9 * p + bob, 6 * p, 6 * p, '#e0ac8b');
    this.rect(ctx, -2 * p, -8 * p + bob, 2 * p, 2 * p, '#111');
    this.rect(ctx, 2 * p, -8 * p + bob, 2 * p, 2 * p, '#111');
    ctx.restore();
  },

  // ------------------------------------------------------------
  // BOSS FINAL ALTER EGO: "EL DIABLO" (Versión oscura/roja de Sergio estilo Akuma/Bison!)
  // ------------------------------------------------------------
  drawElDiablo(ctx, x, y, scale = 2.6, state = 'idle', frame = 0, flip = true) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    const p = scale;

    if (state === 'ko') {
      this.rect(ctx, -16 * p, 10 * p, 30 * p, 6 * p, '#4a0816');
      this.rect(ctx, -18 * p, 11 * p, 10 * p, 5 * p, '#1a1118');
      this.rect(ctx, 10 * p, 8 * p, 8 * p, 7 * p, '#b56576');
      ctx.restore();
      return;
    }

    // Aura de fuego carmesí alrededor de EL DIABLO!
    const auraH = 16 + Math.sin(frame * 10) * 4;
    this.rect(ctx, -9 * p, -auraH * p, 18 * p, (auraH + 15) * p, 'rgba(255, 25, 65, 0.18)');
    if (Math.floor(frame * 8) % 2 === 0) {
      this.rect(ctx, -8 * p, -18 * p, 3 * p, 5 * p, '#ff3b5c');
      this.rect(ctx, 6 * p, -17 * p, 3 * p, 5 * p, '#ff9f1c');
    }

    const bob = Math.floor(frame) % 2 === 0 ? -1 * p : 0;
    const legSwing = state === 'walk' ? (Math.floor(frame) % 2 === 0 ? 2 * p : -2 * p) : 0;

    // Piernas / Rodillazo volador
    if (state === 'kick') {
      this.rect(ctx, -4 * p, 6 * p, 4 * p, 8 * p, '#1f1016');
      this.rect(ctx, 2 * p, 1 * p, 12 * p, 5 * p, '#3d0c18');
      this.rect(ctx, 12 * p, 0, 5 * p, 5 * p, '#ff3b5c');
    } else {
      this.rect(ctx, -5 * p + legSwing, 13 * p, 4 * p, 3 * p, '#0a0507');
      this.rect(ctx, 1 * p - legSwing, 13 * p, 4 * p, 3 * p, '#0a0507');
      this.rect(ctx, -4 * p + legSwing * 0.5, 6 * p, 4 * p, 7 * p, '#241118');
      this.rect(ctx, 0 * p - legSwing * 0.5, 6 * p, 4 * p, 7 * p, '#1a0b10');
    }

    // Chaleco de pelea carmesí/negro sin mangas mostrando brazos maceta oscuros
    this.rect(ctx, -6 * p, -4 * p + bob, 12 * p, 10 * p, state === 'hurt' ? '#ffffff' : '#590d22');
    this.rect(ctx, -2 * p, -4 * p + bob, 4 * p, 10 * p, '#1a090d');

    if (state === 'punch' || state === 'fireball') {
      this.rect(ctx, 5 * p, -2 * p, 12 * p, 4 * p, '#c97a63');
      this.rect(ctx, 15 * p, -4 * p, 6 * p, 7 * p, '#ff3b5c');
    } else {
      this.rect(ctx, -8 * p, -2 * p + bob, 3 * p, 7 * p, '#c97a63');
      this.rect(ctx, 5 * p, -2 * p + bob, 3 * p, 7 * p, '#c97a63');
    }

    // Cabeza + Cuernos/Puntas de cabello diabólico + Lentes gruesos con ojos ROJOS BRILLANTES!
    this.rect(ctx, -4 * p, -12 * p + bob, 8 * p, 8 * p, '#c97a63');
    this.rect(ctx, -5 * p, -15 * p + bob, 10 * p, 4 * p, '#14080e');
    // Cuernitos / mechones rojos hacia arriba!
    this.rect(ctx, -6 * p, -18 * p + bob, 3 * p, 4 * p, '#d90429');
    this.rect(ctx, 3 * p, -18 * p + bob, 3 * p, 4 * p, '#d90429');

    // Lentes negros con brillo carmesí maligno
    this.rect(ctx, -3 * p, -10 * p + bob, 4 * p, 3 * p, '#09090c');
    this.rect(ctx, 1 * p, -10 * p + bob, 4 * p, 3 * p, '#09090c');
    this.rect(ctx, -2 * p, -9 * p + bob, 2 * p, 1 * p, '#ff2a55');
    this.rect(ctx, 2 * p, -9 * p + bob, 2 * p, 1 * p, '#ff2a55');
    // Sonrisa malvada
    this.rect(ctx, -1 * p, -6 * p + bob, 4 * p, 1 * p, '#ffffff');

    ctx.restore();
  }
};

window.PixelArt = PixelArt;
