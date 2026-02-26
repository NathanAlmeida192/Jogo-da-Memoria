let selectedMode = "single";

function setMode(mode) {
    selectedMode = mode;
    alert("Modo selecionado: " + mode);
}

function startGame(difficulty) {
    window.location.href = `game.html?difficulty=${difficulty}&mode=${selectedMode}`;
}