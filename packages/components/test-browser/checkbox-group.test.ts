import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/checkbox-group.js';
import type { TgCheckbox, TgCheckboxGroup } from '../src/checkbox-group.js';

// HIST-55: cenários CT-55.01 a CT-55.16 (contrato DA-54 e 54e).
const criados: Element[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});
const caixa = (v: string, extra = '') => `<tg-checkbox value="${v}" label="Opção ${v}" ${extra}></tg-checkbox>`;
const TRES = caixa('a') + caixa('b') + caixa('c');
async function assentar(g: TgCheckboxGroup): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await g.updateComplete;
    await Promise.all([...g.querySelectorAll<TgCheckbox>('tg-checkbox')].map((c) => c.updateComplete));
  }
}
async function criar(atributos = '', filhas = TRES): Promise<{ form: HTMLFormElement; g: TgCheckboxGroup; c: TgCheckbox[] }> {
  const form = document.createElement('form');
  form.innerHTML = `<tg-checkbox-group lang="pt-BR" name="interesses" label="Interesses" ${atributos}>${filhas}</tg-checkbox-group><button type="reset">r</button>`;
  document.body.append(form);
  criados.push(form);
  const g = form.querySelector('tg-checkbox-group') as TgCheckboxGroup;
  await assentar(g);
  return { form, g, c: [...g.querySelectorAll<TgCheckbox>('tg-checkbox')] };
}
const enviado = (form: HTMLFormElement) => new FormData(form).getAll('interesses');
const pai = (g: TgCheckboxGroup) => g.shadowRoot!.querySelector<TgCheckbox>('tg-checkbox')!;
const estadoDoPai = (g: TgCheckboxGroup) => [pai(g).checked, pai(g).indeterminate];
const input = (c: TgCheckbox) => c.shadowRoot!.querySelector('input')!;
function contar(el: Element): string[] {
  const vistos: string[] = [];
  for (const tipo of ['input', 'change']) el.addEventListener(tipo, () => vistos.push(`${tipo}:${(el as TgCheckboxGroup).value.join('')}`));
  return vistos;
}

describe('HIST-55 <tg-checkbox-group>', () => {
  it('CT-55.01: fieldset com legend; com label-hidden o nome continua', async () => {
    const { g } = await criar('label-hidden');
    const legenda = g.shadowRoot!.querySelector('fieldset > legend')!;
    expect([legenda.textContent?.trim(), legenda.className]).toEqual(['Interesses', 'so-leitor']);
  });

  it('CT-55.02: required sem marcada é inválido, com a mensagem, e o erro some ao marcar', async () => {
    const { form, g, c } = await criar('required');
    expect([form.checkValidity(), g.validity.valueMissing, g.validationMessage]).toEqual([false, true, 'Selecione ao menos uma opção']);
    form.requestSubmit();
    await assentar(g);
    expect(g.shadowRoot!.querySelector('#erro')?.textContent).toContain('Selecione ao menos uma opção');
    // Pelo teclado, e não por clique: no Firefox, o balão nativo do `requestSubmit` cobre a caixa de baixo e engole o clique.
    // Focar outra caixa fecha o balão, que senão continuaria sobre o mesmo ponto no teste seguinte.
    input(c[1]!).focus();
    await userEvent.keyboard(' ');
    await assentar(g);
    expect([form.checkValidity(), g.shadowRoot!.querySelector('#erro')]).toEqual([true, null]);
  });

  it('CT-55.06 e 55.08: uma entrada por marcada, na ordem do DOM; value por código não dispara evento', async () => {
    const { form, g, c } = await criar();
    expect([g.value, enviado(form), g.hasAttribute('value')]).toEqual([[], [], false]);
    const eventos = contar(g);
    g.value = ['c', 'a'];
    await assentar(g);
    expect([g.value, enviado(form), c.map((x) => x.checked), eventos]).toEqual([['a', 'c'], ['a', 'c'], [true, false, true], []]);
    c[1]!.checked = true;
    await assentar(g);
    expect(enviado(form)).toEqual(['a', 'b', 'c']);
  });

  it('CT-55.09: um clique ou Espaço numa filha dá exatamente um input e um change, com value atualizado', async () => {
    const { form, g, c } = await criar('select-all');
    const eventos = contar(g);
    await userEvent.click(input(c[0]!));
    expect(eventos).toEqual(['input:a', 'change:a']);
    eventos.length = 0;
    input(c[1]!).focus();
    await userEvent.keyboard(' ');
    expect(eventos).toEqual(['input:ab', 'change:ab']);
    await assentar(g);
    expect([enviado(form), estadoDoPai(g)]).toEqual([['a', 'b'], [false, true]]);
  });

  it('CT-55.03, 55.04 e 55.10: a caixa pai marca e desmarca as habilitadas, com um input e um change', async () => {
    const { form, g, c } = await criar('select-all', caixa('a') + caixa('b', 'disabled') + caixa('c'));
    expect([pai(g).label, estadoDoPai(g)]).toEqual(['Selecionar tudo', [false, false]]);
    const fora: string[] = [];
    for (const tipo of ['input', 'change']) form.addEventListener(tipo, (e) => fora.push(`${e.type}:${(e.target as Element).localName}`));
    const eventos = contar(g);
    await userEvent.click(input(pai(g)));
    await assentar(g);
    expect(eventos).toEqual(['input:ac', 'change:ac']);
    expect(fora).toEqual(['input:tg-checkbox-group', 'change:tg-checkbox-group']);
    expect([c.map((x) => x.checked), enviado(form), estadoDoPai(g)]).toEqual([[true, false, true], ['a', 'c'], [true, false]]);
    eventos.length = 0;
    input(pai(g)).focus();
    await userEvent.keyboard(' ');
    await assentar(g);
    expect([eventos, g.value, estadoDoPai(g)]).toEqual([['input:', 'change:'], [], [false, false]]);
    g.value = ['a'];
    await assentar(g);
    expect(estadoDoPai(g)).toEqual([false, true]);
  });

  it('CT-55.07: name, required, hint e error-message da filha são ignorados, com aviso', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { form, g } = await criar('', caixa('a', 'name="x" required hint="h" error-message="e" checked') + caixa('b'));
    expect([[...new FormData(form).keys()], form.checkValidity(), g.value]).toEqual([['interesses'], true, ['a']]);
    expect(aviso.mock.calls.filter((a) => String(a[0]).includes('ignora name'))).toHaveLength(1);
  });

  it('CT-55.11: reset volta às marcações iniciais e a caixa pai acompanha', async () => {
    const { form, g } = await criar('select-all', caixa('a', 'checked') + caixa('b'));
    g.value = ['b'];
    await assentar(g);
    form.reset();
    await assentar(g);
    expect([g.value, enviado(form), estadoDoPai(g)]).toEqual([['a'], ['a'], [false, true]]);
  });

  it('CT-55.12: disabled no grupo desabilita todas e não envia; ao reabilitar, a que já era disabled continua', async () => {
    const { form, g, c } = await criar('select-all', caixa('a', 'checked') + caixa('b', 'disabled checked'));
    expect(g.value).toEqual(['a']);
    g.disabled = true;
    await assentar(g);
    expect([c.map((x) => x.disabled), input(pai(g)).disabled, enviado(form), g.value]).toEqual([[true, true], true, [], ['a']]);
    g.disabled = false;
    await assentar(g);
    expect([c.map((x) => x.disabled), enviado(form)]).toEqual([[false, true], ['a']]);
  });

  it('CT-55.13 e 55.16: caixas que entram ou saem atualizam valor e pai; outro filho não entra', async () => {
    const { form, g, c } = await criar('select-all', caixa('a', 'checked') + '<input type="checkbox" value="z" checked>');
    expect(g.value).toEqual(['a']);
    g.value = ['a', 'd'];
    g.insertAdjacentHTML('beforeend', caixa('d') + caixa('e'));
    await assentar(g);
    await assentar(g);
    expect([g.value, enviado(form), estadoDoPai(g)]).toEqual([['a', 'd'], ['a', 'd'], [false, true]]);
    c[0]!.remove();
    await assentar(g);
    expect(enviado(form)).toEqual(['d']);
  });

  it('CT-55.14: Tab passa pela pai e por cada caixa, na ordem do DOM', async () => {
    const { g, c } = await criar('select-all');
    input(pai(g)).focus();
    for (const alvo of c) {
      await userEvent.tab();
      expect(document.activeElement).toBe(g.contains(document.activeElement) ? alvo : null);
    }
  });

  it('CT-55.20: hidden não ocupa espaço', async () => {
    const { g } = await criar('hidden');
    expect(getComputedStyle(g).display).toBe('none');
  });

  it('caixa removida deixa de ser enviada, mesmo sem sobrar nenhuma', async () => {
    const { form, g, c } = await criar('required', caixa('a'));
    g.value = ['a'];
    await assentar(g);
    c[0]!.remove();
    await assentar(g);
    expect([g.value, enviado(form), g.validity.valueMissing]).toEqual([[], [], true]);
  });

  it('o FormData lido logo depois do reset já traz as marcações iniciais', async () => {
    const { form, g } = await criar('', caixa('a', 'checked') + caixa('b'));
    g.value = ['b'];
    await assentar(g);
    form.reset();
    expect(enviado(form)).toEqual(['a']);
  });

  it('caixa removida ou reabilitada com o grupo desabilitado fica com o próprio disabled', async () => {
    const { g, c } = await criar('', caixa('a') + caixa('b', 'disabled'));
    g.disabled = true;
    await assentar(g);
    c[1]!.disabled = false;
    c[0]!.remove();
    await assentar(g);
    expect(c[0]!.disabled).toBe(false);
    g.disabled = false;
    await assentar(g);
    expect(c[1]!.disabled).toBe(false);
  });

  // Último do arquivo: o envio inválido abre o balão nativo, que no Firefox engole cliques; o `blur` o fecha.
  it.each([
    ['', TRES, 0],
    ['select-all', TRES, 0],
    ['select-all', caixa('a', 'disabled') + caixa('b') + caixa('c'), 1],
  ])('CT-55.02: o envio inválido leva o foco à primeira caixa habilitada (%s)', async (atributos, filhas, indice) => {
    const { form, g, c } = await criar(`required ${atributos}`, filhas);
    form.requestSubmit();
    await assentar(g);
    expect(document.activeElement).toBe(c[indice]);
    expect(c[indice]!.shadowRoot!.activeElement).toBe(input(c[indice]!));
    input(c[indice]!).blur();
  });
});
