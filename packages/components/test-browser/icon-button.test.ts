/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import '../src/button.js';
import { TgIconButton } from '../src/icon-button.js';
import { TgIconButton as TgIconButtonDoAgregado } from '../src/index.js';
import type { TgButton } from '../src/button.js';

const criados: HTMLElement[] = [];
async function criar(html: string): Promise<TgIconButton> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = html;
  document.body.append(conteiner);
  criados.push(conteiner);
  const botao = conteiner.querySelector('tg-icon-button')!;
  await botao.updateComplete;
  return botao;
}
const internoDe = (b: Element) => b.shadowRoot!.querySelector('button')!;
const iconeDe = (b: Element) => b.shadowRoot!.querySelector('tg-icon')!;
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);
const comTokens = () => {
  const estilo = document.createElement('style');
  estilo.textContent = tokensCss;
  document.head.append(estilo);
  criados.push(estilo);
};

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('DA-43 contrato do <tg-icon-button>', () => {
  it('registra a tag, exporta pelo agregado e tem os padrões do contrato', async () => {
    const avisos = vigiarAvisos();
    expect(customElements.get('tg-icon-button')).toBe(TgIconButton);
    expect(TgIconButtonDoAgregado).toBe(TgIconButton);
    const botao = await criar('<tg-icon-button icon="xmark" label="Fechar"></tg-icon-button>');
    expect([botao.color, botao.variant, botao.size, botao.type, botao.disabled]).toEqual(['primary', 'text', 'md', 'button', false]);
    expect(botao.getAttribute('variant')).toBe('text');
    expect(avisos).not.toHaveBeenCalled();
  });

  it('CT-31.01: o botão nativo tem o nome acessível do label, e o ícone é decorativo e sem texto', async () => {
    vigiarAvisos();
    const botao = await criar('<tg-icon-button icon="xmark" label="Fechar"></tg-icon-button>');
    const nativo = internoDe(botao);
    expect(nativo.getAttribute('aria-label')).toBe('Fechar');
    expect(nativo.getAttribute('part')).toBe('base');
    expect(iconeDe(botao).getAttribute('name')).toBe('xmark');
    expect(iconeDe(botao).getAttribute('aria-hidden')).toBe('true');
    expect(botao.textContent?.trim()).toBe('');
    expect(botao.shadowRoot!.textContent?.trim()).toBe('');
  });

  it('CT-31.02: sem label, renderiza o botão e avisa uma vez em desenvolvimento', async () => {
    const avisos = vigiarAvisos();
    const botao = await criar('<tg-icon-button icon="xmark"></tg-icon-button>');
    expect(internoDe(botao)).not.toBeNull();
    expect(internoDe(botao).hasAttribute('aria-label')).toBe(false);
    botao.requestUpdate();
    await botao.updateComplete;
    expect(avisos.mock.calls.filter(([m]) => String(m).includes('sem label'))).toHaveLength(1);
    botao.label = '  ';
    await botao.updateComplete;
    expect(avisos.mock.calls.filter(([m]) => String(m).includes('sem label'))).toHaveLength(1);
    botao.label = 'Fechar';
    await botao.updateComplete;
    expect(internoDe(botao).getAttribute('aria-label')).toBe('Fechar');
  });

  it('aria-label no host não é repassado e avisa, apontando o label', async () => {
    const avisos = vigiarAvisos();
    const botao = await criar('<tg-icon-button icon="xmark" aria-label="Fechar"></tg-icon-button>');
    expect(internoDe(botao).hasAttribute('aria-label')).toBe(false);
    expect(avisos.mock.calls.some(([m]) => String(m).includes('aria-label no host') && String(m).includes('label'))).toBe(true);
    // Aviso de aria-label colocado depois de criado: uma vez só.
    const outro = await criar('<tg-icon-button icon="xmark" label="X"></tg-icon-button>');
    avisos.mockClear();
    outro.setAttribute('aria-label', 'A');
    await vi.waitFor(() => expect(avisos.mock.calls.some(([m]) => String(m).includes('aria-label no host'))).toBe(true));
    outro.setAttribute('aria-label', 'B');
    await new Promise((r) => setTimeout(r, 20));
    expect(avisos.mock.calls.filter(([m]) => String(m).includes('aria-label no host'))).toHaveLength(1);
  });

  it.each([
    ['color', 'vermelho', 'primary'],
    ['variant', 'solid', 'text'],
    ['size', 'xl', 'md'],
    ['type', 'enviar', 'button'],
  ])('%s="%s" volta para "%s" e avisa com o nome da tag', async (nome, valor, padrao) => {
    const avisos = vigiarAvisos();
    const botao = await criar(`<tg-icon-button icon="xmark" label="X" ${nome}="${valor}"></tg-icon-button>`);
    expect((botao as unknown as Record<string, string>)[nome]).toBe(padrao);
    expect(avisos.mock.calls.some(([m]) => String(m).includes(`<tg-icon-button> ${nome}="${valor}"`))).toBe(true);
  });

  it('CT-31.04: type padrão button não envia o formulário; submit envia e reset limpa, pelo host', async () => {
    vigiarAvisos();
    const form = document.createElement('form');
    form.innerHTML =
      '<input name="a" value="x"><tg-icon-button id="padrao" icon="xmark" label="Padrão"></tg-icon-button><tg-icon-button id="enviar" type="submit" icon="check" label="Enviar"></tg-icon-button><tg-icon-button id="limpar" type="reset" icon="xmark" label="Limpar"></tg-icon-button>';
    document.body.append(form);
    criados.push(form);
    const envios: Event[] = [];
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      envios.push(e);
    });
    const [padrao, enviar, limpar] = ['padrao', 'enviar', 'limpar'].map((id) => form.querySelector<TgIconButton>(`#${id}`)!);
    await Promise.all([padrao!.updateComplete, enviar!.updateComplete, limpar!.updateComplete]);
    internoDe(padrao!).click();
    await new Promise((r) => setTimeout(r, 10));
    expect(envios).toHaveLength(0);
    internoDe(enviar!).click();
    await vi.waitFor(() => expect(envios).toHaveLength(1));
    form.querySelector('input')!.value = 'mudou';
    internoDe(limpar!).click();
    await vi.waitFor(() => expect(form.querySelector('input')!.value).toBe('x'));
  });

  it('CT-31.05: desabilitado não dispara clique (nem por atributo, nem por fieldset) e herda o visual do Button', async () => {
    vigiarAvisos();
    comTokens();
    const botao = await criar('<tg-icon-button icon="xmark" label="X" disabled></tg-icon-button>');
    const cliques: Event[] = [];
    botao.addEventListener('click', (e) => cliques.push(e));
    botao.click();
    internoDe(botao).click();
    expect(cliques).toHaveLength(0);
    expect(internoDe(botao).disabled).toBe(true);
    const doFieldset = document.createElement('fieldset');
    doFieldset.disabled = true;
    doFieldset.innerHTML = '<tg-icon-button icon="xmark" label="X"></tg-icon-button>';
    document.body.append(doFieldset);
    criados.push(doFieldset);
    const filho = doFieldset.querySelector<TgIconButton>('tg-icon-button')!;
    await filho.updateComplete;
    expect(internoDe(filho).disabled).toBe(true);
  });

  it('CT-31.05: cada cor e variante, em repouso e desabilitada, tem o mesmo fundo, cor e borda do tg-button', async () => {
    vigiarAvisos();
    comTokens();
    const lido = (el: Element) => {
      const e = getComputedStyle(internoDe(el));
      return [e.backgroundColor, e.color, e.borderTopColor, e.borderTopStyle];
    };
    for (const cor of ['primary', 'secondary', 'tertiary']) {
      for (const variante of ['filled', 'outlined', 'text']) {
        for (const desabilitado of [false, true]) {
          const atributos = `color="${cor}" variant="${variante}" ${desabilitado ? 'disabled' : ''}`;
          const icone = await criar(`<tg-icon-button icon="xmark" label="X" ${atributos}></tg-icon-button>`);
          const conteiner = document.createElement('div');
          conteiner.innerHTML = `<tg-button label="X" ${atributos}></tg-button>`;
          document.body.append(conteiner);
          criados.push(conteiner);
          const botao = conteiner.querySelector<TgButton>('tg-button')!;
          await botao.updateComplete;
          expect(lido(icone), `${cor} ${variante} ${desabilitado ? 'desabilitado' : 'repouso'}`).toEqual(lido(botao));
        }
      }
    }
  });

  it('CT-31.06: o botão é quadrado com a altura do Button e o ícone mede 16, 24 e 32 px', async () => {
    vigiarAvisos();
    comTokens();
    for (const [tamanho, lado, icone] of [
      ['sm', 32, 16],
      ['md', 40, 24],
      ['lg', 48, 32],
    ] as const) {
      const botao = await criar(`<tg-icon-button icon="xmark" label="X" size="${tamanho}"></tg-icon-button>`);
      const caixa = internoDe(botao).getBoundingClientRect();
      expect([caixa.width, caixa.height]).toEqual([lado, lado]);
      const desenho = iconeDe(botao).getBoundingClientRect();
      expect([desenho.width, desenho.height]).toEqual([icone + 0, icone + 0].map((v, i) => (i === 0 ? v : v)));
    }
  });

  it('A11y 25/12: o sm ganha área de toque de 40 px no próprio botão; md e lg não precisam e não ganham', async () => {
    vigiarAvisos();
    comTokens();
    const sm = await criar('<tg-icon-button icon="xmark" label="X" size="sm" style="margin:24px"></tg-icon-button>');
    const md = await criar('<tg-icon-button icon="xmark" label="X" size="md" style="margin:24px"></tg-icon-button>');
    const caixaSm = internoDe(sm).getBoundingClientRect();
    // 3 px para fora do botão visual (32 px) ainda cai no host (área ampliada de 40 px); 6 px já não.
    const noHost = (x: number, y: number) => document.elementFromPoint(x, y) === sm;
    expect(noHost(caixaSm.left - 3, caixaSm.top + 16)).toBe(true);
    expect(noHost(caixaSm.right + 3, caixaSm.top + 16)).toBe(true);
    expect(noHost(caixaSm.left + 16, caixaSm.top - 3)).toBe(true);
    expect(noHost(caixaSm.left + 16, caixaSm.bottom + 3)).toBe(true);
    expect(noHost(caixaSm.left - 6, caixaSm.top + 16)).toBe(false);
    const caixaMd = internoDe(md).getBoundingClientRect();
    expect(document.elementFromPoint(caixaMd.left - 3, caixaMd.top + 20) === md).toBe(false);
    // A caixa visual e o anel não mudam: o botão continua com 32 px.
    expect(caixaSm.width).toBe(32);
    // Tocar na borda ampliada ativa o botão.
    const cliques: Event[] = [];
    sm.addEventListener('click', (e) => cliques.push(e));
    document.elementFromPoint(caixaSm.left - 3, caixaSm.top + 16)!.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(cliques).toHaveLength(1);
  });

  it('CT-31.08: só o click nativo, sem evento tg-* customizado', async () => {
    vigiarAvisos();
    const botao = await criar('<tg-icon-button icon="xmark" label="X"></tg-icon-button>');
    const tipos: string[] = [];
    for (const tipo of ['click', 'tg-click', 'tg-press', 'press', 'change']) botao.addEventListener(tipo, () => tipos.push(tipo));
    internoDe(botao).click();
    expect(tipos).toEqual(['click']);
  });

  it('o part base expõe o <button>, e --tg-icon-button-radius sobrescreve o raio e herda o do Button', async () => {
    vigiarAvisos();
    comTokens();
    const botao = await criar('<tg-icon-button icon="xmark" label="X"></tg-icon-button>');
    const padrao = getComputedStyle(internoDe(botao)).borderTopLeftRadius;
    botao.style.setProperty('--tg-button-radius', '3px');
    expect(getComputedStyle(internoDe(botao)).borderTopLeftRadius).toBe('3px');
    botao.style.setProperty('--tg-icon-button-radius', '9px');
    expect(getComputedStyle(internoDe(botao)).borderTopLeftRadius).toBe('9px');
    expect(padrao).not.toBe('9px');
  });

  it('foco: o anel tem recuo de 2 px e vem do próprio componente', async () => {
    vigiarAvisos();
    comTokens();
    const botao = await criar('<tg-icon-button icon="xmark" label="X"></tg-icon-button>');
    botao.focus();
    expect(botao.shadowRoot!.activeElement).toBe(internoDe(botao));
    const estilo = getComputedStyle(internoDe(botao));
    expect([estilo.outlineWidth, estilo.outlineOffset, estilo.outlineStyle]).toEqual(['2px', '2px', 'solid']);
  });
});
