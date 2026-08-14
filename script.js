class Game {
    constructor() {
        this.lives = 3;
        this.score = 0;
        this.currentStage = 0;
        this.activeInterval = null; // Para limpiar bucles de animación/tiempo al cambiar de nivel
        
        this.stages = [
            { title: "1. Monoprogramación", desc: "SISTEMA MONOTAREA: Un proceso se está ejecutando. Esperá a que termine (100%) antes de tocar 'Cargar B'. Si te apurás, chocan en memoria.", type: "monoprogramming" },
            { title: "2. Multiprogramación", desc: "Mantené la CPU activa dando clics sobre los slots cuando su nivel de energía empiece a bajar. ¡Que ninguno llegue a 0!", type: "multiprogramming" },
            { title: "3. Particiones Fijas", desc: "Un proceso de 12KB está descendiendo. Usá las flechas ← y → para mover la partición de 16KB y atajarlo.", type: "fixed_partitions" },
            { title: "4. Desbloqueo de E/S", desc: "Los procesos bloqueados rebotan en pantalla. Atpalos haciendo clic sobre ellos antes de que venza el tiempo.", type: "io_unlock" },
            { title: "5. Reubicación (Registro Base)", desc: "El bloque oscila de izquierda a derecha. Presioná ESPACIO o haz clic para fijarlo justo en la zona libre (verde).", type: "relocation" },
            { title: "6. Protección PSW", desc: "¡Un malware avanza hacia el Kernel! Presioná el botón de Escudo antes de que cruce la barrera roja.", type: "protection" },
            { title: "7. Swapping", desc: "Arrastrá el proceso INACTIVO (gris) hacia la caja de DISCO (SWAP) para liberar la RAM saturada.", type: "swapping" },
            { title: "8. Compactación de Memoria", desc: "Mantené presionado el botón para unir los bloques dispersos, pero soltalo justo dentro de la zona verde de la barra.", type: "compaction" },
            { title: "9. Mapas de Bits", desc: "Encontrá y seleccioná rápidamente 3 ceros ('0') consecutivos en la grilla que cambia con el tiempo.", type: "bitmap" },
            { title: "10. Listas Enlazadas", desc: "Dos nodos libres flotan en la pantalla. Arrastrá una línea o hacé clic en ambos consecutivamente para fusionarlos.", type: "linked_list" },
            { title: "11. First Fit", desc: "Cajas transportadoras se mueven. Hacé clic en el PRIMER hueco (de izquierda a derecha) donde quepa un proceso de 8KB.", type: "first_fit" },
            { title: "12. Next Fit", desc: "El puntero láser (📍) marca la última asignación. Hacé clic en el primer hueco válido A LA DERECHA de la marca.", type: "next_fit" },
            { title: "13. Best Fit", desc: "Elegí el hueco más ajustado para un proceso de 10KB (el que deje el menor residuo posible).", type: "best_fit" },
            { title: "14. Worst Fit", desc: "Elegí el hueco MÁS GRANDE para alojar un proceso de 6KB y dejar un sobrante amplio.", type: "worst_fit" },
            { title: "15. Quick Fit (Ritmo)", desc: "¡Proceso de 16KB cayendo a velocidad moderada! Presioná la tecla '3' antes de que toque el fondo.", type: "quick_fit" }
        ];
    }

    start() {
        this.lives = 3;
        this.score = 0;
        this.currentStage = 0;
        this.showScreen('screen-game');
        this.updateHUD();
        this.loadStage();
    }

    clearIntervals() {
        if (this.activeInterval) {
            clearInterval(this.activeInterval);
            this.activeInterval = null;
        }
    }

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    }

    updateHUD() {
        document.getElementById('hud-stage').innerText = this.currentStage + 1;
        document.getElementById('hud-score').innerText = this.score;
        document.getElementById('hud-lives').innerText = "❤️".repeat(this.lives);
    }

    showFeedback(text, isSuccess) {
        const fb = document.getElementById('feedback');
        fb.innerText = text;
        fb.className = isSuccess ? 'fb-success' : 'fb-error';
        fb.style.display = 'block';
        setTimeout(() => fb.style.display = 'none', 1500);
    }

    failStage(reason) {
        this.clearIntervals();
        this.lives--;
        const container = document.getElementById('game-container');
        container.classList.add('shake');
        setTimeout(() => container.classList.remove('shake'), 300);

        this.showFeedback(reason || "¡ERROR DE KERNEL!", false);
        this.updateHUD();

        if (this.lives <= 0) {
            setTimeout(() => this.gameOver(), 1200);
        } else {
            setTimeout(() => this.loadStage(), 1500);
        }
    }

    passStage(points = 100) {
        this.clearIntervals();
        this.score += points;
        this.showFeedback("¡SISTEMA ESTABLE! +" + points + " PTS", true);
        this.currentStage++;
        this.updateHUD();

        if (this.currentStage >= this.stages.length) {
            setTimeout(() => this.victory(), 1200);
        } else {
            setTimeout(() => this.loadStage(), 1500);
        }
    }

    gameOver() {
        document.getElementById('end-title').innerText = "KERNEL PANIC";
        document.getElementById('end-msg').innerText = "El sistema operativo colapsó por mala gestión de memoria.";
        document.getElementById('end-score').innerText = this.score;
        this.showScreen('screen-end');
    }

    victory() {
        document.getElementById('end-title').innerText = "¡SISTEMA OPTIMIZADO!";
        document.getElementById('end-msg').innerText = "Completaste las 15 mecánicas arcade de Tanenbaum con éxito.";
        document.getElementById('end-score').innerText = this.score;
        this.showScreen('screen-end');
    }

    loadStage() {
        this.clearIntervals();
        const stage = this.stages[this.currentStage];
        document.getElementById('stage-title').innerText = stage.title;
        document.getElementById('stage-desc').innerText = stage.desc;
        const canvas = document.getElementById('dynamic-content');
        canvas.innerHTML = '';

        // Enrutador de minijuegos
        switch(stage.type) {
            case 'monoprogramming': this.stageMonoprogramming(canvas); break;
            case 'multiprogramming': this.stageMultiprogramming(canvas); break;
            case 'fixed_partitions': this.stageFixedPartitions(canvas); break;
            case 'io_unlock': this.stageIOUnlock(canvas); break;
            case 'relocation': this.stageRelocation(canvas); break;
            case 'protection': this.stageProtection(canvas); break;
            case 'swapping': this.stageSwapping(canvas); break;
            case 'compaction': this.stageCompaction(canvas); break;
            case 'bitmap': this.stageBitmap(canvas); break;
            case 'linked_list': this.stageLinkedList(canvas); break;
            case 'first_fit': this.stageFirstFit(canvas); break;
            case 'next_fit': this.stageNextFit(canvas); break;
            case 'best_fit': this.stageBestFit(canvas); break;
            case 'worst_fit': this.stageWorstFit(canvas); break;
            case 'quick_fit': this.stageQuickFit(canvas); break;
        }
    }

    /* =========================================================================
       IMPLEMENTACIÓN DE CADA MÓDULO (VELOCIDAD Y RITMO MODERADO)
       ========================================================================= */

    // 1. Monoprogramación
    stageMonoprogramming(canvas) {
        let progress = 0;
        canvas.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:15px;">
                <div style="width:300px; height:35px; border:2px solid #58a6ff; position:relative; background:#111;">
                    <div id="mono-bar" style="width:0%; height:100%; background:var(--accent-green);"></div>
                    <span style="position:absolute; top:6px; left:25%; color:white; font-size:0.9rem;">Ejecutando Proceso A...</span>
                </div>
                <button class="btn" id="btn-load-b">Cargar Proceso B</button>
            </div>
        `;

        this.activeInterval = setInterval(() => {
            progress += 2; // Velocidad moderada (5 segundos en total)
            const bar = document.getElementById('mono-bar');
            if (bar) bar.style.width = progress + '%';

            if (progress >= 100) {
                this.clearIntervals();
            }
        }, 100);

        document.getElementById('btn-load-b').onclick = () => {
            if (progress < 100) {
                this.failStage("¡COLISIÓN! En Monoprogramación no se puede cargar B sin que termine A.");
            } else {
                this.passStage(100);
            }
        };
    }

    // 2. Multiprogramación (Atrapa el nivel de CPU)
    stageMultiprogramming(canvas) {
        let levels = [100, 100, 100];
        canvas.innerHTML = `
            <div style="display:flex; gap:20px;">
                <div class="cpu-slot" style="text-align:center;">
                    <div style="height:120px; width:40px; background:#222; border:1px solid #fff; position:relative; margin:0 auto 10px;">
                        <div id="slot-0" style="position:absolute; bottom:0; width:100%; height:100%; background:var(--accent-green);"></div>
                    </div>
                    <button class="btn s-btn" data-idx="0">Slot 1</button>
                </div>
                <div class="cpu-slot" style="text-align:center;">
                    <div style="height:120px; width:40px; background:#222; border:1px solid #fff; position:relative; margin:0 auto 10px;">
                        <div id="slot-1" style="position:absolute; bottom:0; width:100%; height:100%; background:var(--accent-green);"></div>
                    </div>
                    <button class="btn s-btn" data-idx="1">Slot 2</button>
                </div>
                <div class="cpu-slot" style="text-align:center;">
                    <div style="height:120px; width:40px; background:#222; border:1px solid #fff; position:relative; margin:0 auto 10px;">
                        <div id="slot-2" style="position:absolute; bottom:0; width:100%; height:100%; background:var(--accent-green);"></div>
                    </div>
                    <button class="btn s-btn" data-idx="2">Slot 3</button>
                </div>
            </div>
            <p id="multi-timer" style="margin-top:10px;">Aguantá el sistema: 5s</p>
        `;

        let timeLeft = 5;
        canvas.querySelectorAll('.s-btn').forEach(btn => {
            btn.onclick = () => {
                let idx = parseInt(btn.dataset.idx);
                levels[idx] = Math.min(100, levels[idx] + 35);
            };
        });

        this.activeInterval = setInterval(() => {
            timeLeft -= 0.1;
            document.getElementById('multi-timer').innerText = `Aguantá el sistema: ${Math.max(0, timeLeft).toFixed(1)}s`;

            for (let i = 0; i < 3; i++) {
                levels[i] -= Math.floor(Math.random() * 4) + 2; // Decaimiento suave
                const bar = document.getElementById(`slot-${i}`);
                if (bar) {
                    bar.style.height = Math.max(0, levels[i]) + '%';
                    bar.style.background = levels[i] < 30 ? 'var(--accent-red)' : 'var(--accent-green)';
                }

                if (levels[i] <= 0) {
                    this.failStage("¡SUB-UTILIZACIÓN DE CPU! Un slot se quedó sin procesos.");
                    return;
                }
            }

            if (timeLeft <= 0) {
                this.passStage(120);
            }
        }, 100);
    }

    // 3. Particiones Fijas (Interactivo con movimiento)
    stageFixedPartitions(canvas) {
        canvas.innerHTML = `
            <div style="position:relative; width:100%; height:220px; background:#000; border:1px solid #30363d; overflow:hidden;">
                <div id="falling-proc" style="position:absolute; top:0; left:120px; width:60px; height:40px; background:var(--accent-yellow); color:#000; font-weight:bold; display:flex; align-items:center; justify-content:center; border-radius:4px;">12 KB</div>
                <div style="position:absolute; bottom:0; width:100%; display:flex; justify-content:space-around;">
                    <div class="p-box" data-size="8" style="width:80px; height:60px; border:2px dashed red; color:white; text-align:center;">8 KB</div>
                    <div class="p-box" data-size="16" style="width:100px; height:80px; border:2px dashed green; color:white; text-align:center;">16 KB</div>
                    <div class="p-box" data-size="64" style="width:120px; height:100px; border:2px dashed yellow; color:white; text-align:center;">64 KB</div>
                </div>
            </div>
            <p>Hacé clic en la partición adecuada para atajar el proceso de 12KB.</p>
        `;

        let posY = 0;
        const proc = document.getElementById('falling-proc');

        this.activeInterval = setInterval(() => {
            posY += 2; // Caída constante
            if (proc) proc.style.top = posY + 'px';

            if (posY >= 140) {
                this.failStage("El proceso no fue asignado a ninguna partición a tiempo.");
            }
        }, 40);

        canvas.querySelectorAll('.p-box').forEach(box => {
            box.onclick = () => {
                const size = parseInt(box.dataset.size);
                if (size === 16) {
                    this.passStage(110);
                } else if (size === 8) {
                    this.failStage("¡Overflow! 12KB no entran en una partición de 8KB.");
                } else {
                    this.failStage("Fragmentación interna excesiva al meter 12KB en 64KB.");
                }
            };
        });
    }

    // 4. Desbloqueo de E/S (Objetivos en movimiento)
    stageIOUnlock(canvas) {
        canvas.innerHTML = `
            <div id="io-area" style="position:relative; width:100%; height:220px; background:#050505; border:1px solid #30363d; overflow:hidden;"></div>
            <p>¡Hacé clic sobre los 3 procesos bloqueados por E/S para liberarlos!</p>
        `;

        const area = document.getElementById('io-area');
        let count = 3;
        let targets = [];

        for (let i = 0; i < 3; i++) {
            let el = document.createElement('div');
            el.className = 'ram-block io-blocked';
            el.style.cssText = `position:absolute; width:60px; height:60px; left:${50 + i * 180}px; top:${30 + i * 40}px; display:flex; align-items:center; justify-content:center; font-weight:bold; cursor:pointer;`;
            el.innerText = 'E/S';
            
            let dirX = (i % 2 === 0 ? 1 : -1) * 2;
            let dirY = 1.5;
            targets.push({ el, x: 50 + i * 180, y: 30 + i * 40, dirX, dirY });

            el.onclick = () => {
                el.style.display = 'none';
                el.dataset.done = 'true';
                count--;
                if (count === 0) this.passStage(120);
            };
            area.appendChild(el);
        }

        this.activeInterval = setInterval(() => {
            targets.forEach(t => {
                if (t.el.dataset.done) return;
                t.x += t.dirX;
                t.y += t.dirY;

                if (t.x <= 0 || t.x >= 500) t.dirX *= -1;
                if (t.y <= 0 || t.y >= 150) t.dirY *= -1;

                t.el.style.left = t.x + 'px';
                t.el.style.top = t.y + 'px';
            });
        }, 30);
    }

    // 5. Reubicación (Oscilación / Timing)
    stageRelocation(canvas) {
        canvas.innerHTML = `
            <div style="width:100%; height:50px; background:#21262d; position:relative; border:1px solid #fff; overflow:hidden;">
                <div style="position:absolute; left:40%; width:25%; height:100%; background:rgba(46,160,67,0.4); border:2px dashed var(--accent-green); text-align:center; line-height:50px;">ZONA VALIDA</div>
                <div id="moving-proc" style="position:absolute; left:0%; width:20%; height:100%; background:var(--accent-blue); text-align:center; line-height:50px; font-weight:bold;">PROCESO</div>
            </div>
            <button class="btn" id="btn-lock" style="margin-top:20px;">FIJAR REGISTRO BASE (ESPACIO)</button>
        `;

        let posX = 0;
        let dir = 1.5;
        const proc = document.getElementById('moving-proc');

        this.activeInterval = setInterval(() => {
            posX += dir;
            if (posX <= 0 || posX >= 80) dir *= -1;
            if (proc) proc.style.left = posX + '%';
        }, 20);

        const lock = () => {
            if (posX >= 40 && posX <= 45) {
                this.passStage(130);
            } else {
                this.failStage("Violación de límites de memoria fuera del rango permitido.");
            }
        };

        document.getElementById('btn-lock').onclick = lock;
    }

    // 6. Protección PSW
    stageProtection(canvas) {
        canvas.innerHTML = `
            <div style="position:relative; width:100%; height:180px; background:#000; border:1px solid #30363d; overflow:hidden;">
                <div id="virus-p" class="ram-block bad-process" style="position:absolute; left:10px; top:50px; width:70px; height:70px; display:flex; align-items:center; justify-content:center;">VIRUS</div>
                <div style="position:absolute; right:120px; top:0; bottom:0; width:4px; background:red;"></div>
                <span style="position:absolute; right:20px; top:10px; color:red; font-size:0.8rem;">Límite Kernel</span>
            </div>
            <button class="btn" id="btn-firewall" style="margin-top:15px; background:var(--accent-red);">ACTIVAR FIREWALL / PSW</button>
        `;

        let posX = 10;
        const virus = document.getElementById('virus-p');

        this.activeInterval = setInterval(() => {
            posX += 2.5; // Velocidad de avance prudente
            if (virus) virus.style.left = posX + 'px';

            if (posX >= 450) {
                this.failStage("¡El proceso corrupto sobreescribió la memoria del Kernel!");
            }
        }, 30);

        document.getElementById('btn-firewall').onclick = () => {
            if (posX < 450) {
                this.passStage(110);
            }
        };
    }

    // 7. Swapping (Arrastrar y Soltar / Drag and Drop)
    stageSwapping(canvas) {
        canvas.innerHTML = `
            <div style="display:flex; justify-content:space-around; width:100%; align-items:center;">
                <div style="border:2px solid #58a6ff; padding:15px; width:180px; text-align:center;">
                    <h4>RAM (SATURADA)</h4>
                    <div class="ram-block" style="margin-bottom:8px; padding:10px;">Proceso Activo</div>
                    <div id="drag-idle" draggable="true" class="ram-block" style="background:gray; cursor:grab; padding:10px; font-weight:bold;">Proceso Inactivo ✋</div>
                </div>
                <div id="drop-zone" style="border:2px dashed var(--accent-yellow); padding:30px; width:180px; text-align:center; background:rgba(210,153,34,0.1);">
                    <h4>DISCO (SWAP)</h4>
                    <p style="font-size:0.8rem;">Arrastrá acá el proceso inactivo</p>
                </div>
            </div>
        `;

        const dragItem = document.getElementById('drag-idle');
        const dropZone = document.getElementById('drop-zone');

        dragItem.ondragstart = (e) => { e.dataTransfer.setData('text', 'swapped'); };
        dropZone.ondragover = (e) => e.preventDefault();
        dropZone.ondrop = (e) => {
            e.preventDefault();
            this.passStage(120);
        };
    }

    // 8. Compactación de Memoria
    stageCompaction(canvas) {
        canvas.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:15px;">
                <p>Mantené presionado el botón y soltalo cuando la barra esté en la <strong>ZONA VERDE</strong>.</p>
                <div style="width:300px; height:30px; background:#21262d; position:relative; border:1px solid #fff;">
                    <div style="position:absolute; left:70%; width:20%; height:100%; background:rgba(46,160,67,0.5);"></div>
                    <div id="comp-bar" style="width:0%; height:100%; background:var(--accent-yellow);"></div>
                </div>
                <button class="btn" id="btn-comp">COMPACTAR RAM</button>
            </div>
        `;

        let val = 0;
        let pressing = false;
        const btn = document.getElementById('btn-comp');

        btn.onmousedown = () => {
            pressing = true;
            this.activeInterval = setInterval(() => {
                if (pressing && val < 100) {
                    val += 2;
                    const bar = document.getElementById('comp-bar');
                    if (bar) bar.style.width = val + '%';
                }
            }, 30);
        };

        btn.onmouseup = () => {
            pressing = false;
            this.clearIntervals();
            if (val >= 70 && val <= 90) {
                this.passStage(140);
            } else {
                this.failStage("Compactación a destiempo. La memoria sigue fragmentada o sobrecargaste la CPU.");
            }
        };
    }

    // 9. Mapas de Bits
    stageBitmap(canvas) {
        canvas.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center;">
                <p>Marcá <strong>3 ceros '0' consecutivos</strong> libres para alojar 3KB:</p>
                <div class="bitmap-grid" id="bm-grid" style="display:grid; grid-template-columns:repeat(8, 40px); gap:5px;"></div>
            </div>
        `;

        const pattern = [1, 0, 0, 0, 1, 1, 0, 1];
        const grid = document.getElementById('bm-grid');
        let selected = [];

        pattern.forEach((val, idx) => {
            const cell = document.createElement('div');
            cell.className = 'bitmap-cell ' + (val === 1 ? 'occupied' : '');
            cell.innerText = val;

            cell.onclick = () => {
                if (val === 1) return;
                cell.classList.add('active');
                selected.push(idx);

                if (selected.length === 3) {
                    selected.sort((a, b) => a - b);
                    if (selected[1] === selected[0] + 1 && selected[2] === selected[1] + 1) {
                        this.passStage(130);
                    } else {
                        this.failStage("Las celdas en un mapa de bits deben ser estrictamente consecutivas.");
                    }
                }
            };
            grid.appendChild(cell);
        });
    }

    // 10. Listas Enlazadas (Coalescing)
    stageLinkedList(canvas) {
        canvas.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:20px;">
                <div style="display:flex; align-items:center; gap:15px;">
                    <div id="node1" class="ram-block" style="padding:15px; background:#21262d; border:2px solid #58a6ff;">Hueco A (4KB)</div>
                    <div style="font-size:1.5rem;">🔗</div>
                    <div id="node2" class="ram-block" style="padding:15px; background:#21262d; border:2px solid #58a6ff;">Hueco B (8KB)</div>
                </div>
                <button class="btn" id="btn-merge">FUSIONAR HUECOS CONTIGUOS</button>
            </div>
        `;

        document.getElementById('btn-merge').onclick = () => {
            document.getElementById('node1').innerText = "Hueco Unificado (12KB)";
            document.getElementById('node1').style.background = "var(--accent-green)";
            document.getElementById('node2').style.display = "none";
            setTimeout(() => this.passStage(110), 800);
        };
    }

    // 11. First Fit
    stageFirstFit(canvas) {
        canvas.innerHTML = `
            <p>Proceso a alojar: <strong>8 KB</strong>. Elegí con FIRST FIT:</p>
            <div style="display:flex; gap:15px; justify-content:center; margin-top:20px;">
                <div class="ram-block opt-fit" data-ok="true" style="padding:20px;">Hueco 1: 12 KB</div>
                <div class="ram-block opt-fit" data-ok="false" style="padding:20px;">Hueco 2: 20 KB</div>
            </div>
        `;

        canvas.querySelectorAll('.opt-fit').forEach(opt => {
            opt.onclick = () => {
                if (opt.dataset.ok === "true") this.passStage(100);
                else this.failStage("First Fit debe seleccionar el PRIMER hueco disponible donde quepa.");
            };
        });
    }

    // 12. Next Fit
    stageNextFit(canvas) {
        canvas.innerHTML = `
            <p>Última asignación realizada en Hueco 1 (📍). Alojá <strong>4 KB</strong> usando NEXT FIT:</p>
            <div style="display:flex; gap:15px; justify-content:center; margin-top:20px; align-items:center;">
                <div class="ram-block" style="padding:15px; opacity:0.4;">Hueco 1 (📍)</div>
                <div class="ram-block opt-fit" data-ok="false" style="padding:15px;">Hueco 2 (2 KB)</div>
                <div class="ram-block opt-fit" data-ok="true" style="padding:15px;">Hueco 3 (8 KB)</div>
            </div>
        `;

        canvas.querySelectorAll('.opt-fit').forEach(opt => {
            opt.onclick = () => {
                if (opt.dataset.ok === "true") this.passStage(110);
                else this.failStage("Next Fit busca a partir de la última posición y omite los huecos más pequeños.");
            };
        });
    }

    // 13. Best Fit
    stageBestFit(canvas) {
        canvas.innerHTML = `
            <p>Proceso a alojar: <strong>10 KB</strong>. Elegí BEST FIT:</p>
            <div style="display:flex; gap:15px; justify-content:center; margin-top:20px;">
                <div class="ram-block opt-fit" data-ok="false" style="padding:20px;">Hueco 1: 32 KB</div>
                <div class="ram-block opt-fit" data-ok="true" style="padding:20px;">Hueco 2: 12 KB</div>
            </div>
        `;

        canvas.querySelectorAll('.opt-fit').forEach(opt => {
            opt.onclick = () => {
                if (opt.dataset.ok === "true") this.passStage(100);
                else this.failStage("Best Fit debe seleccionar el hueco que deje la menor fragmentación posible.");
            };
        });
    }

    // 14. Worst Fit
    stageWorstFit(canvas) {
        canvas.innerHTML = `
            <p>Proceso a alojar: <strong>6 KB</strong>. Elegí WORST FIT:</p>
            <div style="display:flex; gap:15px; justify-content:center; margin-top:20px;">
                <div class="ram-block opt-fit" data-ok="false" style="padding:20px;">Hueco 1: 8 KB</div>
                <div class="ram-block opt-fit" data-ok="true" style="padding:20px;">Hueco 2: 64 KB</div>
            </div>
        `;

        canvas.querySelectorAll('.opt-fit').forEach(opt => {
            opt.onclick = () => {
                if (opt.dataset.ok === "true") this.passStage(100);
                else this.failStage("Worst Fit asigna el hueco MÁS GRANDE para dejar un sobrante útil.");
            };
        });
    }

    // 15. Quick Fit (Ritmo controlado)
    stageQuickFit(canvas) {
        canvas.innerHTML = `
            <div style="text-align:center;">
                <h3>⚠️ ¡PROCESO DE 16KB ENTRANDO!</h3>
                <p>Presioná la tecla de tu teclado <strong>3</strong> para mandarlo a la cola de 16KB.</p>
                <div style="display:flex; gap:15px; justify-content:center; margin-top:15px;">
                    <div style="border:1px solid #fff; padding:10px;">[1] Cola 4KB</div>
                    <div style="border:1px solid #fff; padding:10px;">[2] Cola 8KB</div>
                    <div style="border:2px solid var(--accent-green); padding:10px; color:var(--accent-green); font-weight:bold;">[3] Cola 16KB</div>
                </div>
            </div>
        `;

        const handleKey = (e) => {
            if (e.key === '3') {
                window.removeEventListener('keydown', handleKey);
                this.passStage(150);
            } else if (['1', '2'].includes(e.key)) {
                window.removeEventListener('keydown', handleKey);
                this.failStage("Proceso enviado a una cola con un tamaño de bloque incorrecto.");
            }
        };

        window.addEventListener('keydown', handleKey);
    }
}

const game = new Game();