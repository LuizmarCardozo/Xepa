// Inicia a navegação depois da tentativa de carregar a sessão.
// A tela de loading (#splash, no index.html) cobre a página até a primeira
// tela estar pronta, evitando a tela branca.
function hideSplash() {
  const splash = document.getElementById("splash");
  if (!splash || splash.dataset.done) return;
  splash.dataset.done = "1";
  splash.classList.add("splash-out");
  setTimeout(() => splash.remove(), 350);
}
window.hideSplash = hideSplash;

// Rede de segurança: se algo travar, nunca deixa o loading preso para sempre.
setTimeout(hideSplash, 15000);

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const backendReady = window.Backend?.ready;
    if (typeof backendReady === "function") {
      try {
        await Promise.race([
          backendReady(),
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error("Tempo esgotado ao conectar ao Firebase.")),
              10000,
            ),
          ),
        ]);
      } catch (error) {
        console.error(error);
      }
    }

    if (window.Auth?.user) {
      // Vendedor que voltou do Google no passo 1: falta CPF, banca e localização.
      await Router.go(
        window.Auth.user.needsCompletion ? "cadastro" : "home",
      );
    } else {
      await Router.go("login");
    }
  } catch (error) {
    console.error(error);
  } finally {
    hideSplash();
    // Aquece o cache das telas mais usadas depois que a primeira já apareceu.
    setTimeout(
      () =>
        Router.prefetch?.([
          "home",
          "ofertas",
          "pedidos",
          "perfil",
          "minhasOfertas",
          "carteira",
        ]),
      800,
    );
  }
});