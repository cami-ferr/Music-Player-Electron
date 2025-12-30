const player = document.getElementById('player');
const playBtn = document.querySelector('.play.botao');
const proximaBtn = document.querySelector('.proxima.botao');
const anteriorBtn = document.querySelector('.anterior.botao');
const volumeMaisBtn = document.querySelector('.mais.botao');
const volumeMenosBtn = document.querySelector('.menos.botao');
const tituloEl = document.querySelector('.titulo');
const artistaEl = document.querySelector('.cantor');
const capaEl = document.querySelector('.capa');

const barra = document.querySelector('.barra-progresso');
const bolinha = document.querySelector('.bolinha');
const progresso = document.querySelector('.progresso');

let arrastando = false;
let usuarioArrastando = false;
let ignorarClick = false;

const SECS_TO_RESTART = 3;


const musicas = [
  {
    src: 'musicas/newjeans.mp3',
    titulo: 'New Jeans',
    artista: 'NewJeans',
    capa: 'capas/newjeans.jpg'
  },
  {
    src: 'musicas/ditto.mp3',
    titulo: 'Ditto',
    artista: 'NewJeans',
    capa: 'capas/ditto.jpg'
  },
  {
    src: 'musicas/aeao.mp3',
    titulo: 'AEAO',
    artista: 'DynamicDuo',
    capa: 'capas/aeao.jpg'
  },
  {
    src: 'musicas/heaven.mp3',
    titulo: 'Heaven',
    artista: 'EXO',
    capa: 'capas/heaven.jpg'
  },
  {
    src: 'musicas/piedpiper.mp3',
    titulo: 'Pied Piper',
    artista: 'BTS',
    capa: 'capas/piedpiper.jpg'
  }
];

let musicaAtual = 0;

atualizarPlayer();
atualizarBotoesVolume();

// ------------------------ BOTÃO PLAY -----------------------
playBtn.addEventListener('click', () => {
    if (player.paused) {
        player.play();
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    } else {
        player.pause();
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    }
});

// --------------------- TROCAR MÚSICA ------------------------
proximaBtn.addEventListener('click', () => {
    musicaAtual++;
    if (musicaAtual >= musicas.length) musicaAtual = 0;
    atualizarPlayer();
    player.play();
    atualizarIconePlay();
});


anteriorBtn.addEventListener('click', () => {

    const durationAvailable = !!player.duration && !isNaN(player.duration);

  
    if (durationAvailable && player.currentTime > SECS_TO_RESTART) {
        player.currentTime = 0;     
        atualizarIconePlay && atualizarIconePlay();
        return;
    }

    musicaAtual--;
    if (musicaAtual < 0) musicaAtual = musicas.length - 1;

    atualizarPlayer();

    player.play();
    atualizarIconePlay && atualizarIconePlay();
});

// --------------------- VOLUME ------------------------------
volumeMaisBtn.addEventListener('click', () => {
    player.volume = Math.min(player.volume + 0.1, 1);
    atualizarBotoesVolume();
});

volumeMenosBtn.addEventListener('click', () => {
    player.volume = Math.max(player.volume - 0.1, 0);
    atualizarBotoesVolume();
});

function atualizarBotoesVolume() {
    volumeMaisBtn.classList.toggle('desativado', player.volume >= 1);
    volumeMenosBtn.classList.toggle('desativado', player.volume <= 0);
}

// ---------------------- PLAYER -----------------------------
function atualizarPlayer() {
    const musica = musicas[musicaAtual];
    player.src = musica.src;
    tituloEl.textContent = musica.titulo;
    artistaEl.textContent = musica.artista;
    capaEl.style.backgroundImage = `url('${musica.capa}')`;
    // player.play();
}

function atualizarIconePlay() {
    if (!playBtn) return;
    if (player.paused) {
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    } else {
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    }
}

// ---------------------- FORMATAR TEMPO ----------------------
function formatarTempo(segundos) {
    const m = Math.floor(segundos / 60);
    const s = Math.floor(segundos % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// ---------------------- ATUALIZA PROGRESSO -----------------
player.addEventListener('timeupdate', () => {
    if (usuarioArrastando) return; // não sobrescrever arraste

    const porcentagem = (player.currentTime / player.duration) * 100;

    progresso.style.width = `${porcentagem}%`;
    bolinha.style.left = `${porcentagem}%`;

    document.getElementById('tempo-atual').textContent =
        formatarTempo(player.currentTime);
});

player.addEventListener('loadedmetadata', () => {
    document.getElementById('tempo-total').textContent =
        formatarTempo(player.duration);
});

// ----------------------- CLICK NA BARRA ---------------------
barra.addEventListener('click', (e) => {
    if (ignorarClick) return; // impede bug ao arrastar

    const largura = barra.clientWidth;
    const x = e.offsetX;
    const novaPos = (x / largura) * player.duration;
    player.currentTime = novaPos;
});

// ------------------------ ARRASTA A BOLINHA ----------------
bolinha.addEventListener('mousedown', () => {
    arrastando = true;
    usuarioArrastando = true;
    ignorarClick = true; // evita click acidental ao soltar
});

document.addEventListener('mouseup', () => {
    arrastando = false;
    usuarioArrastando = false;

    // libera o click após 50ms
    setTimeout(() => {
        ignorarClick = false;
    }, 50);
});

document.addEventListener('mousemove', (e) => {
    if (!arrastando) return;

    const rect = barra.getBoundingClientRect();
    let x = e.clientX - rect.left;

    // limites
    x = Math.max(0, Math.min(x, rect.width));

    const porcentagem = (x / rect.width) * 100;

    progresso.style.width = `${porcentagem}%`;
    bolinha.style.left = `${porcentagem}%`;

    const novaPos = (x / rect.width) * player.duration;
    player.currentTime = novaPos;
});

// --------------------INICIA PROXIMA MUSICA--------------
player.addEventListener('ended', () => {
    musicaAtual++;
    if (musicaAtual >= musicas.length) musicaAtual = 0; // volta para a primeira
    atualizarPlayer();
});