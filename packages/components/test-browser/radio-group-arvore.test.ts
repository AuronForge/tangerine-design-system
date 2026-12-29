import { afterEach, describe, expect, it } from 'vitest';
import { cdp } from 'vitest/browser';
import '../src/radio-group.js';
import type { TgRadioGroup } from '../src/radio-group.js';

// HIST-34 (P5/P6, condição 2 da A11y): a árvore de acessibilidade do navegador enxerga os <tg-radio> (light DOM) como radios dentro do radiogroup do
// shadow, com nome, estado marcado e posição ("1 de 3"). O CDP só existe no Chromium; Firefox e WebKit ficam com o roteiro manual (NVDA e VoiceOver).
const criados: HTMLElement[] = [];
afterEach(() => criados.splice(0).forEach((c) => c.remove()));

interface NoAx {
  role?: { value: string };
  name?: { value: string };
  properties?: { name: string; value: { value: unknown } }[];
  ignored?: boolean;
}

describe.skipIf(!navigator.userAgent.includes('Chrome'))('árvore de acessibilidade (Chromium, CDP)', () => {
  it('três radios dentro de um radiogroup nomeado, com o estado marcado e o tamanho do conjunto', async () => {
    const c = document.createElement('div');
    c.innerHTML = `<tg-radio-group label="Plano" value="b"><tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio><tg-radio value="c" disabled>Empresa</tg-radio></tg-radio-group>`;
    document.body.append(c);
    criados.push(c);
    const el = c.firstElementChild as TgRadioGroup;
    await el.updateComplete;
    await Promise.all([...el.querySelectorAll('tg-radio')].map((r) => (r as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    await el.updateComplete;
    const sessao = cdp();
    await sessao.send('Accessibility.enable');
    // O teste roda dentro de um iframe do executor do Vitest: a árvore é a do quadro filho.
    const { frameTree } = (await sessao.send('Page.getFrameTree')) as { frameTree: { childFrames?: { frame: { id: string } }[] } };
    const frameId = frameTree.childFrames?.[0]?.frame.id;
    const { nodes } = (await sessao.send('Accessibility.getFullAXTree', frameId ? { frameId } : {})) as { nodes: NoAx[] };
    const util = nodes.filter((n) => !n.ignored);
    const grupo = util.find((n) => n.role?.value === 'radiogroup' && n.name?.value.includes('Plano'));
    expect(grupo, 'radiogroup "Plano"').toBeDefined();
    const radios = util.filter((n) => n.role?.value === 'radio');
    expect(radios.map((r) => r.name?.value)).toEqual(['Básico', 'Pro', 'Empresa']);
    const prop = (n: NoAx, nome: string) => n.properties?.find((p) => p.name === nome)?.value.value;
    expect(radios.map((r) => prop(r, 'checked'))).toEqual(['false', 'true', 'false']);
    expect(prop(radios[2]!, 'disabled')).toBe(true);
  });
});
