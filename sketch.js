
// ==========================================
// JOGO DE NAVES - POO + JAVASCRIPT
// ==========================================


// ==========================================
// CLASSE NAVE (JOGADOR)
// ==========================================

class Nave {

    constructor(x, y, cor) {
        this.xNave = x;
        this.yNave = y;
        this.cor = cor;
        this.vida = 100;
        this.vidaMaxima = 100;
    }

    show() {
        fill(this.cor);
        square(this.xNave, this.yNave, 20);
    }

    move() {

        if (keyIsDown(UP_ARROW)) {
            this.yNave -= 3;
        }

        if (keyIsDown(DOWN_ARROW)) {
            this.yNave += 3;
        }

        // Impede a nave de sair da tela
        this.yNave = Math.max(0, Math.min(height - 20, this.yNave));
    }

}


// ==========================================
// CLASSE BULLET (BALAS)
// ==========================================

class Bullet {

    constructor(x, y, speed, cor) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.cor = cor;
    }

    show() {
        fill(this.cor);
        circle(this.x, this.y, 5);
    }

    automove() {
        this.x += this.speed;
    }

}


// ==========================================
// CLASSE INIMIGO
// HERDA DA CLASSE NAVE
// ==========================================

class Inimigo extends Nave {

    constructor(x, y, cor, l, a, especial = false) {

        super(x, y, cor);

        this.w = l;
        this.h = a;

        this.especial = especial;

        // Inimigo normal: 1 ponto de vida
        // Inimigo especial: 3 pontos de vida
        this.vida = especial ? 3 : 1;

        this.velocidade = especial ? 1.5 : 2.5;

        this.ultimoTiro = millis();
        this.intervaloTiro = especial ? 1800 : 2500;

    }

    show() {

        fill(this.cor);

        rect(
            this.xNave,
            this.yNave,
            this.w,
            this.h
        );

        // Vida do inimigo especial
        if (this.especial) {

            fill("white");

            textSize(10);

            text(
                "HP: " + this.vida,
                this.xNave,
                this.yNave - 5
            );

        }

    }

    automove() {

        this.xNave += this.velocidade;

        if (this.xNave > width + this.w) {

            this.respawn();

        }

    }

    respawn() {

        this.xNave = -this.w;

        this.yNave = random(30, height - 30);

        this.vida = this.especial ? 3 : 1;

    }

    shot() {

        if (millis() - this.ultimoTiro >= this.intervaloTiro) {

            badguysBullets.push(
                new Bullet(
                    this.xNave + this.w,
                    this.yNave + this.h / 2,
                    4,
                    "orange"
                )
            );

            this.ultimoTiro = millis();

        }

    }

    takeDamage() {

        this.vida--;

        if (this.vida <= 0) {

            this.respawn();

            return true;

        }

        return false;

    }

}


// ==========================================
// CLASSE POWER UP
// ==========================================

class PowerUp {

    constructor(x, y, tipo) {

        this.x = x;
        this.y = y;

        this.tipo = tipo;

        this.tamanho = 14;

        this.velocidade = 1.5;

    }

    show() {

        if (this.tipo === "vida") {

            fill("lime");

        } else {

            fill("cyan");

        }

        circle(this.x, this.y, this.tamanho);

        fill("black");

        textAlign(CENTER, CENTER);

        textSize(10);

        if (this.tipo === "vida") {
            text("+", this.x, this.y);
        } else {
            text("S", this.x, this.y);
        }

        textAlign(LEFT, BASELINE);

    }

    automove() {

        this.x += this.velocidade;

    }

}


// ==========================================
// VARIÁVEIS GLOBAIS
// ==========================================

let player;

let enemies = [];

let ammunition = [];

let badguysBullets = [];

let powerUps = [];

let estadoJogo = "inicio";

let ultimoDisparo = 0;

let intervaloDisparo = 350;

let ultimoDano = 0;

let intervaloDano = 1000;

let ultimoPowerUp = 0;

let intervaloPowerUp = 9000;

let escudoAtivo = false;

let tempoEscudo = 0;

let duracaoEscudo = 5000;

let pontuacao = 0;


// ==========================================
// CONFIGURAÇÃO INICIAL
// ==========================================

function setup() {

    createCanvas(600, 400);

    textFont("Arial");

}


// ==========================================
// INICIAR / REINICIAR JOGO
// ==========================================

function resetGame() {

    player = new Nave(550, 190, "red");

    enemies = [];

    ammunition = [];

    badguysBullets = [];

    powerUps = [];

    pontuacao = 0;

    ultimoDisparo = 0;

    ultimoDano = 0;

    ultimoPowerUp = millis();

    escudoAtivo = false;

    // Cria três inimigos normais
    for (let i = 0; i < 3; i++) {

        enemies.push(
            new Inimigo(
                -50 - i * 180,
                random(30, 350),
                "blue",
                30,
                20
            )
        );

    }

    // Cria um inimigo especial
    enemies.push(
        new Inimigo(
            -400,
            random(30, 350),
            "purple",
            40,
            30,
            true
        )
    );

    estadoJogo = "jogando";

}


// ==========================================
// DRAW PRINCIPAL
// ==========================================

function draw() {

    background(15, 15, 40);

    if (estadoJogo === "inicio") {

        telaInicial();

    }

    else if (estadoJogo === "jogando") {

        game();

    }

    else if (estadoJogo === "gameover") {

        telaGameOver();

    }

}


// ==========================================
// TELA INICIAL
// ==========================================

function telaInicial() {

    fill("white");

    textAlign(CENTER);

    textSize(35);

    text("SPACE GAME", width / 2, 120);

    textSize(18);

    text("Prepare-se para enfrentar os inimigos!", width / 2, 170);

    textSize(15);

    text("Setas: movimentar nave", width / 2, 230);

    text("Espaço: disparar", width / 2, 255);

    textSize(20);

    fill("lime");

    text("PRESSIONE ENTER PARA COMEÇAR", width / 2, 320);

    textAlign(LEFT);

}


// ==========================================
// JOGO PRINCIPAL
// ==========================================

function game() {

    // Jogador
    player.move();

    player.show();

    // Disparos
    drawBullets();

    drawBadGuysBullets();

    // Inimigos
    for (let enemy of enemies) {

        enemy.show();

        enemy.automove();

        enemy.shot();

    }

    // Power Ups
    drawPowerUps();

    // Colisões
    collisionEnemyPlayer();

    collisionEnemyBullets();

    collisionPlayerBullets();

    collisionPowerUps();

    // Remover objetos fora da tela
    removeBullets();

    removeBadGuysBullets();

    removePowerUps();

    // Sistema de escudo
    if (escudoAtivo) {

        if (millis() - tempoEscudo >= duracaoEscudo) {

            escudoAtivo = false;

        }

        fill("cyan");

        noFill();

        stroke("cyan");

        circle(
            player.xNave + 10,
            player.yNave + 10,
            35
        );

        noStroke();

    }

    // Gerar Power Ups periodicamente
    if (millis() - ultimoPowerUp >= intervaloPowerUp) {

        spawnPowerUp();

        ultimoPowerUp = millis();

    }

    // Interface
    drawHealthBar();

    drawScore();

    if (player.vida <= 0) {

        estadoJogo = "gameover";

    }

}


// ==========================================
// DISPARO DO JOGADOR
// ==========================================

function keyPressed() {

    if (keyCode === ENTER && estadoJogo === "inicio") {

        resetGame();

    }

    else if (keyCode === ENTER && estadoJogo === "gameover") {

        estadoJogo = "inicio";

    }

    if (keyCode === 32 && estadoJogo === "jogando") {

        if (millis() - ultimoDisparo >= intervaloDisparo) {

            ammunition.push(
                new Bullet(
                    player.xNave,
                    player.yNave + 10,
                    -5,
                    "white"
                )
            );

            ultimoDisparo = millis();

        }

    }

}


// ==========================================
// DESENHAR BALAS DO JOGADOR
// ==========================================

function drawBullets() {

    for (let bullet of ammunition) {

        bullet.show();

        bullet.automove();

    }

}


// ==========================================
// DESENHAR BALAS DOS INIMIGOS
// ==========================================

function drawBadGuysBullets() {

    for (let bullet of badguysBullets) {

        bullet.show();

        bullet.automove();

    }

}


// ==========================================
// REMOVER BALAS DO JOGADOR
// ==========================================

function removeBullets() {

    for (let i = ammunition.length - 1; i >= 0; i--) {

        if (ammunition[i].x < -10) {

            ammunition.splice(i, 1);

        }

    }

}


// ==========================================
// REMOVER BALAS DOS INIMIGOS
// ==========================================

function removeBadGuysBullets() {

    for (let i = badguysBullets.length - 1; i >= 0; i--) {

        if (badguysBullets[i].x > width + 10) {

            badguysBullets.splice(i, 1);

        }

    }

}


// ==========================================
// COLISÃO INIMIGO X JOGADOR
// ==========================================

function collisionEnemyPlayer() {

    for (let enemy of enemies) {

        if (rectRect(
            player.xNave,
            player.yNave,
            20,
            20,
            enemy.xNave,
            enemy.yNave,
            enemy.w,
            enemy.h
        )) {

            damagePlayer();

            enemy.respawn();

        }

    }

}


// ==========================================
// COLISÃO BALA INIMIGA X JOGADOR
// ==========================================

function collisionEnemyBullets() {

    for (let i = badguysBullets.length - 1; i >= 0; i--) {

        if (circleRect(
            badguysBullets[i].x,
            badguysBullets[i].y,
            5,
            player.xNave,
            player.yNave,
            20,
            20
        )) {

            damagePlayer();

            badguysBullets.splice(i, 1);

        }

    }

}


// ==========================================
// COLISÃO BALA DO JOGADOR X INIMIGO
// ==========================================

function collisionPlayerBullets() {

    for (let i = ammunition.length - 1; i >= 0; i--) {

        let atingiu = false;

        for (let enemy of enemies) {

            if (circleRect(
                ammunition[i].x,
                ammunition[i].y,
                5,
                enemy.xNave,
                enemy.yNave,
                enemy.w,
                enemy.h
            )) {

                let derrotou = enemy.takeDamage();

                if (derrotou) {

                    pontuacao += enemy.especial ? 50 : 10;

                }

                ammunition.splice(i, 1);

                atingiu = true;

                break;

            }

        }

        if (atingiu) {
            continue;
        }

    }

}


// ==========================================
// SISTEMA DE DANO DO JOGADOR
// ==========================================

function damagePlayer() {

    // Evita receber dano várias vezes no mesmo instante
    if (millis() - ultimoDano < intervaloDano) {
        return;
    }

    // Escudo impede perda de vida
    if (escudoAtivo) {
        return;
    }

    player.vida -= 10;

    player.vida = Math.max(0, player.vida);

    ultimoDano = millis();

}


// ==========================================
// BARRA DE VIDA
// ==========================================

function drawHealthBar() {

    fill("white");

    textSize(14);

    text("VIDA", 15, 25);

    // Fundo da barra
    fill("gray");

    rect(65, 12, 120, 15);

    // Cor muda de acordo com a vida
    if (player.vida > 60) {

        fill("lime");

    }

    else if (player.vida > 30) {

        fill("yellow");

    }

    else {

        fill("red");

    }

    // Barra proporcional à vida
    rect(65, 12, 120 * (player.vida / 100), 15);

    fill("white");

    text(player.vida + "/100", 195, 25);

}


// ==========================================
// PONTUAÇÃO
// ==========================================

function drawScore() {

    fill("white");

    textSize(15);

    text("Pontos: " + pontuacao, 470, 25);

}


// ==========================================
// GERAR POWER UPS
// ==========================================

function spawnPowerUp() {

    let tipo;

    if (random() < 0.5) {

        tipo = "vida";

    } else {

        tipo = "escudo";

    }

    powerUps.push(
        new PowerUp(
            0,
            random(30, height - 30),
            tipo
        )
    );

}


// ==========================================
// DESENHAR POWER UPS
// ==========================================

function drawPowerUps() {

    for (let power of powerUps) {

        power.show();

        power.automove();

    }

}


// ==========================================
// COLISÃO POWER UP X JOGADOR
// ==========================================

function collisionPowerUps() {

    for (let i = powerUps.length - 1; i >= 0; i--) {

        if (circleRect(
            powerUps[i].x,
            powerUps[i].y,
            powerUps[i].tamanho,
            player.xNave,
            player.yNave,
            20,
            20
        )) {

            if (powerUps[i].tipo === "vida") {

                // Recupera 30 pontos de vida
                player.vida += 30;

                player.vida = Math.min(
                    player.vidaMaxima,
                    player.vida
                );

            }

            else if (powerUps[i].tipo === "escudo") {

                // Ativa escudo temporário
                escudoAtivo = true;

                tempoEscudo = millis();

            }

            powerUps.splice(i, 1);

        }

    }

}


// ==========================================
// REMOVER POWER UPS
// ==========================================

function removePowerUps() {

    for (let i = powerUps.length - 1; i >= 0; i--) {

        if (powerUps[i].x > width + 20) {

            powerUps.splice(i, 1);

        }

    }

}


// ==========================================
// COLISÃO RETÂNGULO X RETÂNGULO
// ==========================================

function rectRect(x1, y1, w1, h1, x2, y2, w2, h2) {

    return (
        x1 < x2 + w2 &&
        x1 + w1 > x2 &&
        y1 < y2 + h2 &&
        y1 + h1 > y2
    );

}



function circleRect(cx, cy, diameter, rx, ry, rw, rh) {

    let raio = diameter / 2;

    let closestX = Math.max(rx, Math.min(cx, rx + rw));

    let closestY = Math.max(ry, Math.min(cy, ry + rh));

    let distanciaX = cx - closestX;

    let distanciaY = cy - closestY;

    let distancia = distanciaX * distanciaX +
                    distanciaY * distanciaY;

    return distancia <= raio * raio;

}


// ==========================================
// TELA GAME OVER
// ==========================================

function telaGameOver() {

    fill("red");

    textAlign(CENTER);

    textSize(40);

    text("GAME OVER", width / 2, 130);

    fill("white");

    textSize(20);

    text(
        "Pontuação: " + pontuacao,
        width / 2,
        190
    );

    textSize(16);

    text(
        "Pressione ENTER para voltar ao menu",
        width / 2,
        260
    );

    textAlign(LEFT);

}
