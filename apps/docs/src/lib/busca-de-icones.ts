// Comportamento da página de Ícones no navegador (HIST-28, CA6).
interface Tangerine {
  registerIcons(icones: readonly unknown[]): void;
}

const LOTE = 48;
const ESPERA_DA_BUSCA = 200;

const termosDe = (texto: string): string[] => texto.toLowerCase().split(/[\s-]+/).filter(Boolean);

export function iniciarBuscaDeIcones(): void {
  const busca = document.querySelector<HTMLElement>('[data-busca-icones]');
  const campo = busca?.querySelector('input');
  const status = busca?.querySelector('[data-status]');
  if (!busca || !campo || !status) return;

  const { base = '', contagem = '', contagemUm = '', nenhum = '' } = busca.dataset;
  const textoDaContagem = (n: number) => (n === 1 ? contagemUm : contagem.replace('{n}', String(n)));
  const tangerine = import(/* @vite-ignore */ `${base}/tangerine.js`) as Promise<Tangerine>;

  /** Carrega o módulo do ícone e só então põe o `<tg-icon>`, para ele nunca aparecer sem registro. */
  async function desenhar(item: HTMLElement): Promise<void> {
    const [{ registerIcons }, modulo] = await Promise.all([tangerine, import(/* @vite-ignore */ `${base}/icones/${item.dataset['modulo']}`) as Promise<object>]);
    registerIcons(Object.values(modulo));
    const icone = document.createElement('tg-icon');
    icone.setAttribute('name', item.dataset['nome'] ?? '');
    item.prepend(icone);
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { isIntersecting, target } of entradas) {
        if (!isIntersecting) continue;
        observador.unobserve(target);
        // Falha de rede: o nome continua na lista, e o desenho é tentado de novo na próxima vez que o item entrar na tela.
        desenhar(target as HTMLElement).catch(() => setTimeout(() => observador.observe(target), 5000));
      }
    },
    { rootMargin: '200px' },
  );

  const listas = [...document.querySelectorAll<HTMLElement>('[data-icones]')].map((secao) => {
    const itens = [...secao.querySelectorAll<HTMLElement>('li')].map((elemento) => ({
      elemento,
      texto: `${elemento.dataset['nome']} ${elemento.dataset['aliases'] ?? ''}`,
    }));
    const mais = secao.querySelector<HTMLElement>('[data-mais]');
    const contador = secao.querySelector<HTMLElement>('[data-contagem]');
    let limite = LOTE;
    let achados = itens;

    const mostrar = () => {
      const visiveis = new Set(achados.slice(0, limite));
      for (const item of itens) item.elemento.hidden = !visiveis.has(item);
      if (mais) mais.hidden = achados.length <= limite;
    };
    mais?.addEventListener('click', () => {
      const primeiroNovo = achados[limite]?.elemento;
      limite += LOTE;
      mostrar();
      // O foco vai para o primeiro ícone novo: o botão desce na página, ou some no último lote.
      if (primeiroNovo) {
        // O tabindex="-1" só existe para o <li> poder receber o foco por código; sai quando o foco sai, para o item não ficar como alvo de foco.
        primeiroNovo.tabIndex = -1;
        primeiroNovo.addEventListener('blur', () => primeiroNovo.removeAttribute('tabindex'), { once: true });
        primeiroNovo.focus();
      }
    });
    // Marca nunca é desenhada na documentação: só o nome.
    if (secao.dataset['icones'] !== 'brands') for (const { elemento } of itens) observador.observe(elemento);

    mostrar();
    return (termos: string[]): number => {
      achados = itens.filter(({ texto }) => termos.every((termo) => texto.includes(termo)));
      limite = LOTE;
      mostrar();
      if (contador) {
        contador.hidden = termos.length === 0;
        contador.textContent = textoDaContagem(achados.length);
      }
      return achados.length;
    };
  });

  const filtrar = () => {
    const termos = termosDe(campo.value);
    const total = listas.reduce((soma, lista) => soma + lista(termos), 0);
    if (termos.length === 0) status.textContent = '';
    else status.textContent = total === 0 ? nenhum.replace('{termo}', () => campo.value.trim()) : textoDaContagem(total);
  };
  let espera: ReturnType<typeof setTimeout> | undefined;
  campo.addEventListener('input', () => {
    clearTimeout(espera);
    espera = setTimeout(filtrar, ESPERA_DA_BUSCA);
  });

  busca.hidden = false;
  // O navegador pode devolver o texto do campo ao voltar para a página.
  if (campo.value) filtrar();
}
