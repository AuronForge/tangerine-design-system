import { afterEach, describe, expect, it, vi } from 'vitest';
import { farEye } from '@auronforge/tangerine-icons/fa/regular/eye.js';
import { faCalendar } from '@auronforge/tangerine-icons/fa/solid/calendar.js';
import { faEye } from '@auronforge/tangerine-icons/fa/solid/eye.js';
import { TgIcon } from '../src/icon.js';
import type { TgIconSize } from '../src/icon.js';
import { ICONES_INTERNOS } from '../src/icon/icones-internos.js';
import { TgIcon as TgIconDoAgregado, registerIcons } from '../src/index.js';
import type { TangerineIcon } from '../src/index.js';

const criados: HTMLElement[] = [];
async function criar(html: string): Promise<TgIcon> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = html;
  document.body.append(conteiner);
  criados.push(conteiner);
  const icone = conteiner.querySelector('tg-icon')!;
  await icone.updateComplete;
  return icone;
}
const svgDe = (icone: TgIcon) => icone.shadowRoot!.querySelector('svg');
const desenhoDe = (icone: TgIcon) => [...icone.shadowRoot!.querySelectorAll('path')].map((p) => p.getAttribute('d'));
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

// O registro é global na página: cada teste usa um nome próprio.
let contador = 0;
const novoIcone = (extra: Partial<TangerineIcon> = {}): TangerineIcon => ({ name: `teste-icone-${++contador}`, viewBox: '0 0 10 20', paths: ['M0 0h10v20z'], ...extra });

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('DA-42 contrato do <tg-icon>', () => {
  it('registra a tag, com os padrões do contrato e as propriedades refletidas', async () => {
    expect(customElements.get('tg-icon')).toBe(TgIcon);
    expect(TgIconDoAgregado).toBe(TgIcon);
    const icone = await criar('<tg-icon name="eye"></tg-icon>');
    expect([icone.name, icone.label, icone.size]).toEqual(['eye', '', 'md']);
    icone.name = 'check';
    icone.label = 'Concluído';
    icone.size = 'lg' satisfies TgIconSize;
    await icone.updateComplete;
    expect(['name', 'label', 'size'].map((a) => icone.getAttribute(a))).toEqual(['check', 'Concluído', 'lg']);
  });

  it('desenha o SVG a partir do dado, com o part svg, sem distorcer', async () => {
    const svg = svgDe(await criar('<tg-icon name="eye"></tg-icon>'))!;
    expect(svg.getAttribute('part')).toBe('svg');
    expect(svg.getAttribute('viewBox')).toBe(faEye.viewBox);
    expect(svg.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');
    expect(svg.querySelector('path')).toBeInstanceOf(SVGPathElement);
    expect(svg.querySelector('path')!.getAttribute('d')).toBe(faEye.paths[0]);
  });

  it('troca o desenho quando o nome muda', async () => {
    const icone = await criar('<tg-icon name="eye"></tg-icon>');
    icone.name = 'check';
    await icone.updateComplete;
    expect(desenhoDe(icone)).toEqual([...ICONES_INTERNOS.find((i) => i.name === 'check')!.paths]);
  });
});

describe('CT-28.04 e CT-28.05 acessibilidade', () => {
  it('sem label é decorativo: host com aria-hidden, sem role nem nome', async () => {
    const icone = await criar('<tg-icon name="check"></tg-icon>');
    expect(icone.getAttribute('aria-hidden')).toBe('true');
    expect(svgDe(icone)!.hasAttribute('role')).toBe(false);
    expect(svgDe(icone)!.hasAttribute('aria-label')).toBe(false);
  });

  it('com label, o svg tem role="img" e o nome, e o host volta à árvore de acessibilidade', async () => {
    const icone = await criar('<tg-icon name="circle-xmark" label="Erro no envio"></tg-icon>');
    expect(icone.hasAttribute('aria-hidden')).toBe(false);
    expect(svgDe(icone)!.getAttribute('role')).toBe('img');
    expect(svgDe(icone)!.getAttribute('aria-label')).toBe('Erro no envio');
  });

  it('acompanha o label em runtime; label só com espaços conta como vazio', async () => {
    const icone = await criar('<tg-icon name="check"></tg-icon>');
    icone.label = 'Feito';
    await icone.updateComplete;
    expect(icone.hasAttribute('aria-hidden')).toBe(false);
    icone.label = '  ';
    await icone.updateComplete;
    expect(icone.getAttribute('aria-hidden')).toBe('true');
    expect(svgDe(icone)!.hasAttribute('role')).toBe(false);
  });

  it('não remove o aria-hidden que o produto colocou', async () => {
    const icone = await criar('<tg-icon name="check" label="Feito" aria-hidden="true"></tg-icon>');
    expect(icone.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('CT-28.07 a CT-28.09 tamanho e cor', () => {
  it.each([['sm', 16], ['md', 24], ['lg', 32]])('%s mede %i px, com 2 px de respiro', async (tamanho, px) => {
    const icone = await criar(`<tg-icon name="bars" size="${tamanho}"></tg-icon>`);
    for (const caixa of [icone.getBoundingClientRect(), svgDe(icone)!.getBoundingClientRect()]) expect([caixa.width, caixa.height]).toEqual([px, px]);
    expect(getComputedStyle(svgDe(icone)!).padding).toBe('2px');
  });

  it('desenho não quadrado fica centrado e dentro da área útil', async () => {
    const icone = await criar('<tg-icon name="eye"></tg-icon>');
    const caixa = icone.getBoundingClientRect();
    const desenho = svgDe(icone)!.querySelector('path')!.getBoundingClientRect();
    // Folga menor que 0,1 px: o Firefox arredonda as caixas a 1/60 de pixel (mede 20,017).
    expect(desenho.width).toBeLessThan(20.1);
    expect(desenho.left + desenho.width / 2).toBeCloseTo(caixa.left + 12, 0);
    expect(desenho.top + desenho.height / 2).toBeCloseTo(caixa.top + 12, 0);
  });

  it('o produto muda o tamanho pela variável', async () => {
    const icone = await criar('<div style="--tg-icon-size-md: 40px"><tg-icon name="eye"></tg-icon></div>');
    expect(icone.getBoundingClientRect().width).toBe(40);
  });

  it('a cor do desenho é a do texto', async () => {
    const icone = await criar('<div style="color: rgb(1, 2, 3)"><tg-icon name="eye"></tg-icon></div>');
    expect(getComputedStyle(svgDe(icone)!.querySelector('path')!).fill).toBe('rgb(1, 2, 3)');
  });

  it('size inválido, por atributo ou propriedade, volta ao md com aviso; atributo removido volta sem aviso', async () => {
    const aviso = vigiarAvisos();
    const icone = await criar('<tg-icon name="eye" size="xl"></tg-icon>');
    expect(icone.size).toBe('md');
    expect(icone.getAttribute('size')).toBe('md');
    expect(aviso).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/^\[tangerine\] <tg-icon> size="xl"/));
    (icone as { size: string }).size = 'enorme';
    await icone.updateComplete;
    expect(icone.size).toBe('md');
    expect(aviso).toHaveBeenCalledTimes(2);
    icone.size = 'lg';
    await icone.updateComplete;
    icone.removeAttribute('size');
    await icone.updateComplete;
    expect(icone.size).toBe('md');
    expect(aviso).toHaveBeenCalledTimes(2);
  });
});

describe('CT-28.16 ícones pré-registrados', () => {
  it('são os 15 internos, com o nome canônico do Font Awesome, e renderizam sem registerIcons', async () => {
    const aviso = vigiarAvisos();
    expect(ICONES_INTERNOS.map((i) => i.name)).toEqual(['arrow-down', 'arrow-up-right-from-square', 'bars', 'check', 'chevron-right', 'circle-check', 'circle-exclamation', 'circle-info', 'circle-xmark', 'eye', 'eye-slash', 'magnifying-glass', 'minus', 'triangle-exclamation', 'xmark']);
    for (const { name, paths } of ICONES_INTERNOS) expect(desenhoDe(await criar(`<tg-icon name="${name}"></tg-icon>`))).toEqual([...paths]);
    expect(aviso).not.toHaveBeenCalled();
  });
});

describe('CT-28.06 e registro tardio', () => {
  it('nome não registrado: vazio, com a caixa mantida e um aviso com o nome', async () => {
    const aviso = vigiarAvisos();
    const icone = await criar('<tg-icon name="nao-existe" label="x"></tg-icon>');
    expect(svgDe(icone)).toBeNull();
    expect(icone.getBoundingClientRect().width).toBe(24);
    icone.label = 'y';
    await icone.updateComplete;
    expect(aviso).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('"nao-existe"'));
  });

  it('sem name também avisa', async () => {
    const aviso = vigiarAvisos();
    await criar('<tg-icon></tg-icon>');
    expect(aviso).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('sem name'));
  });

  it('atualiza sozinho quando o nome é registrado depois', async () => {
    vigiarAvisos();
    const novo = novoIcone();
    const icone = await criar(`<tg-icon name="${novo.name}"></tg-icon>`);
    registerIcons([novo]);
    await icone.updateComplete;
    expect(desenhoDe(icone)).toEqual([...novo.paths]);
  });

  it('deixa de esperar o nome antigo quando o name muda', async () => {
    vigiarAvisos();
    const [antigo, atual] = [novoIcone(), novoIcone({ paths: ['M1 1h1'] })];
    const icone = await criar(`<tg-icon name="${antigo.name}"></tg-icon>`);
    icone.name = atual.name;
    await icone.updateComplete;
    const atualizar = vi.spyOn(icone, 'requestUpdate');
    registerIcons([antigo]);
    expect(atualizar).not.toHaveBeenCalled();
    registerIcons([atual]);
    await icone.updateComplete;
    expect(desenhoDe(icone)).toEqual(['M1 1h1']);
  });

  it('desconectado não é atualizado; ao reconectar, mostra o ícone registrado nesse meio-tempo', async () => {
    vigiarAvisos();
    const novo = novoIcone();
    const icone = await criar(`<tg-icon name="${novo.name}"></tg-icon>`);
    const pai = icone.parentElement!;
    icone.remove();
    const atualizar = vi.spyOn(icone, 'requestUpdate');
    registerIcons([novo]);
    expect(atualizar).not.toHaveBeenCalled();
    pai.append(icone);
    await icone.updateComplete;
    expect(desenhoDe(icone)).toEqual([...novo.paths]);
  });
});

describe('CT-28.10, 11, 12, 19 e 23 registerIcons', () => {
  it('registra ícones do produto e do Font Awesome, sem mexer nos internos', async () => {
    const aviso = vigiarAvisos();
    const boleto = { name: 'meuapp-boleto', viewBox: '0 0 8 8', paths: ['M0 0h8', 'M0 4h8'] };
    registerIcons([boleto, faCalendar, farEye]);
    expect(desenhoDe(await criar('<tg-icon name="meuapp-boleto"></tg-icon>'))).toEqual(boleto.paths);
    expect(desenhoDe(await criar('<tg-icon name="calendar"></tg-icon>'))).toEqual([...faCalendar.paths]);
    expect(desenhoDe(await criar('<tg-icon name="regular-eye"></tg-icon>'))).toEqual([...farEye.paths]);
    expect(desenhoDe(await criar('<tg-icon name="eye"></tg-icon>'))).toEqual([...faEye.paths]);
    expect(aviso).not.toHaveBeenCalled();
  });

  it('o primeiro registro vence: outro desenho avisa; o mesmo desenho é silencioso', async () => {
    const aviso = vigiarAvisos();
    registerIcons([faEye, { ...faEye, paths: [...faEye.paths] }]);
    expect(aviso).not.toHaveBeenCalled();
    registerIcons([{ ...faEye, paths: ['M0 0'] }]);
    registerIcons([{ ...faEye, viewBox: '0 0 1 1' }]);
    registerIcons([{ ...faEye, paths: [...faEye.paths, 'M0 0'] }]);
    expect(aviso.mock.calls).toEqual(Array(3).fill(['[tangerine] o ícone "eye" já está registrado com outro desenho; o registro repetido foi ignorado.']));
    expect(desenhoDe(await criar('<tg-icon name="eye"></tg-icon>'))).toEqual([...faEye.paths]);
  });

  it('mudar o objeto depois do registro não muda o desenho', async () => {
    const paths = ['M0 0h1'];
    const novo = novoIcone({ paths });
    registerIcons([novo]);
    paths[0] = 'M9 9h9';
    expect(desenhoDe(await criar(`<tg-icon name="${novo.name}"></tg-icon>`))).toEqual(['M0 0h1']);
  });

  it.each(['Meu-Icone', 'meu_icone', '-x', 'x--y', '', 'a b'])('nome inválido "%s" é ignorado com aviso', (name) => {
    const aviso = vigiarAvisos();
    registerIcons([novoIcone({ name })]);
    expect(aviso).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(`"${name}" é inválido`));
  });

  it('item que não é ícone é ignorado com aviso, e os outros da lista entram', async () => {
    const aviso = vigiarAvisos();
    const bom = novoIcone();
    registerIcons([undefined, '<svg></svg>', { name: 'teste-sem-paths', viewBox: '0 0 1 1' }, bom] as unknown as TangerineIcon[]);
    expect(aviso).toHaveBeenCalledTimes(3);
    expect(desenhoDe(await criar(`<tg-icon name="${bom.name}"></tg-icon>`))).toEqual([...bom.paths]);
  });

  it('marcação no desenho não vira HTML', async () => {
    const mal = '"><script>window.__invadiu = 1</script><image href=x onerror="window.__invadiu = 1">';
    const novo = novoIcone({ paths: [mal] });
    registerIcons([novo]);
    const icone = await criar(`<tg-icon name="${novo.name}"></tg-icon>`);
    expect(svgDe(icone)!.querySelectorAll('*').length).toBe(1);
    expect(desenhoDe(icone)).toEqual([mal]);
    expect((window as { __invadiu?: number }).__invadiu).toBeUndefined();
  });
});
