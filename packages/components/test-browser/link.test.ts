import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgLink } from '../src/link.js';
import { hrefPermitido, relDoLink } from '../src/link/link.js';
import { TgLink as TgLinkDoAgregado } from '../src/index.js';
import { setTangerineMessages } from '../src/index.js';

const criados: HTMLElement[] = [];
async function criar(html: string): Promise<TgLink> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = html;
  document.body.append(conteiner);
  criados.push(conteiner);
  const link = conteiner.querySelector('tg-link')!;
  await link.updateComplete;
  return link;
}
const ancoraDe = (l: TgLink) => l.shadowRoot!.querySelector('a');
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
});

describe('DA-43 contrato do <tg-link>', () => {
  it('registra a tag e exporta pelo agregado', () => {
    expect(customElements.get('tg-link')).toBe(TgLink);
    expect(TgLinkDoAgregado).toBe(TgLink);
  });

  it('com href: um <a> nativo com o part link, o texto no light DOM e o host em linha', async () => {
    const avisos = vigiarAvisos();
    const link = await criar('<p>Veja <tg-link href="/licencas">Licenças</tg-link>.</p>');
    const a = ancoraDe(link)!;
    expect(a.getAttribute('href')).toBe('/licencas');
    expect(a.getAttribute('part')).toBe('link');
    expect(a.querySelector('slot')).not.toBeNull();
    expect(link.textContent).toBe('Licenças');
    expect(getComputedStyle(link).display).toBe('inline');
    expect(a.hasAttribute('target')).toBe(false);
    expect(a.hasAttribute('rel')).toBe(false);
    expect(a.querySelector('tg-icon')).toBeNull();
    expect(avisos).not.toHaveBeenCalled();
  });

  it.each(['', '   '])('sem href (%j): não há <a>, o texto sai simples e avisa uma vez', async (valor) => {
    const avisos = vigiarAvisos();
    const link = await criar(`<tg-link href="${valor}">Sem destino</tg-link>`);
    expect(ancoraDe(link)).toBeNull();
    expect(link.shadowRoot!.querySelector('slot')).not.toBeNull();
    link.requestUpdate();
    await link.updateComplete;
    expect(avisos).toHaveBeenCalledTimes(1);
    expect(avisos.mock.calls[0]![0]).toContain('sem href');
  });

  it('o atributo href ausente também vira texto simples', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link>Sem atributo</tg-link>');
    expect(ancoraDe(link)).toBeNull();
  });

  it.each(['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd'])(
    'href %j é recusado: sem <a> e com aviso',
    async (href) => {
      const avisos = vigiarAvisos();
      const link = document.createElement('tg-link');
      link.href = href;
      link.textContent = 'Perigo';
      document.body.append(link);
      criados.push(link);
      await link.updateComplete;
      expect(ancoraDe(link)).toBeNull();
      expect(avisos.mock.calls.some(([m]) => String(m).includes('não é permitido'))).toBe(true);
    },
  );

  it.each([
    'https://exemplo.com/a?b=1',
    'http://exemplo.com',
    'mailto:oi@exemplo.com',
    'tel:+5511999999999',
    '/relativo',
    'relativo/outro',
    '../acima',
    '#ancora',
    '?q=1',
  ])('href %j é aceito', async (href) => {
    const avisos = vigiarAvisos();
    const link = await criar(`<tg-link href="${href}">Ok</tg-link>`);
    expect(ancoraDe(link)).not.toBeNull();
    expect(avisos).not.toHaveBeenCalled();
  });

  it('hrefPermitido e relDoLink (funções puras)', () => {
    expect(hrefPermitido('HTTPS://x.com')).toBe(true);
    expect(hrefPermitido('\u0001javascript:x')).toBe(false);
    expect(relDoLink('', '')).toBeUndefined();
    expect(relDoLink('nofollow', '')).toBe('nofollow');
    expect(relDoLink('', '_blank')).toBe('noopener noreferrer');
    expect(relDoLink('nofollow', '_BLANK')).toBe('nofollow noopener');
    expect(relDoLink('NoOpener nofollow', '_blank')).toBe('NoOpener nofollow');
  });

  it('target=_blank: acrescenta noopener e noreferrer, mostra o ícone (aria-hidden) e põe o aviso dentro do <a>', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="https://exemplo.com/ajuda" target="_blank">Ajuda</tg-link>');
    const a = ancoraDe(link)!;
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    const icone = a.querySelector('tg-icon')!;
    expect(icone.getAttribute('name')).toBe('arrow-up-right-from-square');
    expect(icone.getAttribute('aria-hidden')).toBe('true');
    const oculto = a.querySelector('.so-leitor')!;
    expect(oculto.textContent).toBe(', abre em nova aba');
    // O texto fica no tamanho de 1 px, só para leitor de tela, e o texto visível do produto não muda.
    expect(oculto.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(link.textContent).toBe('Ajuda');
  });

  it('target=_blank mantém o rel do produto e só acrescenta noopener', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="https://x.com" target="_blank" rel="nofollow">X</tg-link>');
    expect(ancoraDe(link)!.getAttribute('rel')).toBe('nofollow noopener');
  });

  it('o aviso de nova aba segue o idioma da página e o setTangerineMessages', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="https://x.com" target="_blank">X</tg-link>');
    const oculto = () => ancoraDe(link)!.querySelector('.so-leitor')!.textContent;
    document.documentElement.setAttribute('lang', 'en');
    await vi.waitFor(() => expect(oculto()).toBe(', opens in a new tab'));
    document.documentElement.setAttribute('lang', 'es');
    await vi.waitFor(() => expect(oculto()).toBe(', se abre en una pestaña nueva'));
    document.documentElement.setAttribute('lang', 'pt-BR');
    setTangerineMessages('pt', { link: { newTab: 'abre em outra aba' } });
    await vi.waitFor(() => expect(oculto()).toBe(', abre em outra aba'));
    setTangerineMessages('pt', { link: { newTab: 'abre em nova aba' } });
  });

  it('download é repassado ao <a>', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="/arquivo.pdf" download="manual.pdf">Manual</tg-link>');
    expect(ancoraDe(link)!.getAttribute('download')).toBe('manual.pdf');
  });

  it('focus() do host chega ao <a> (delegatesFocus) e o clique nativo chega ao host', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="#alvo">Ir</tg-link>');
    link.focus();
    expect(link.shadowRoot!.activeElement).toBe(ancoraDe(link));
    const cliques: Event[] = [];
    link.addEventListener('click', (e) => {
      e.preventDefault();
      cliques.push(e);
    });
    ancoraDe(link)!.click();
    expect(cliques).toHaveLength(1);
  });

  it('mudar o href depois de criado atualiza o <a>, e voltar a vazio remove o <a>', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="/a">A</tg-link>');
    link.href = '/b';
    await link.updateComplete;
    expect(ancoraDe(link)!.getAttribute('href')).toBe('/b');
    link.href = '';
    await link.updateComplete;
    expect(ancoraDe(link)).toBeNull();
  });

  it('propriedades nulas (atributo removido por script) voltam ao padrão sem erro', async () => {
    vigiarAvisos();
    const link = await criar('<tg-link href="/a" target="_blank" rel="nofollow" download="x">A</tg-link>');
    link.target = null as unknown as string;
    link.rel = null as unknown as string;
    link.download = null as unknown as string;
    await link.updateComplete;
    const a = ancoraDe(link)!;
    expect([a.hasAttribute('target'), a.hasAttribute('rel'), a.hasAttribute('download')]).toEqual([false, false, false]);
    link.href = null as unknown as string;
    await link.updateComplete;
    expect(ancoraDe(link)).toBeNull();
  });
});
