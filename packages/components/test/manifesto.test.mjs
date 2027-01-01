// CT-17: o custom-elements.json descreve exatamente a API do contrato do Button (ADR-0006, HIST-17 CA7).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
const botao = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-button');

// Tabela de `arquitetura/contratos/e04-button-contrato.md`.
const CONTRATO = [
  { propriedade: 'color', atributo: 'color', tipo: 'TgButtonColor', padrao: "'primary'" },
  { propriedade: 'variant', atributo: 'variant', tipo: 'TgButtonVariant', padrao: "'filled'" },
  { propriedade: 'size', atributo: 'size', tipo: 'TgButtonSize', padrao: "'md'" },
  { propriedade: 'type', atributo: 'type', tipo: 'TgButtonType', padrao: "'button'" },
  { propriedade: 'disabled', atributo: 'disabled', tipo: 'boolean', padrao: 'false' },
  { propriedade: 'label', atributo: 'label', tipo: 'string', padrao: "''" },
  { propriedade: 'accessibleLabel', atributo: 'accessible-label', tipo: 'string', padrao: "''" },
  { propriedade: 'accessibleDescription', atributo: 'accessible-description', tipo: 'string', padrao: "''" },
];

test('CT-17.07: o manifesto descreve o tg-button com a classe TgButton', () => {
  assert.ok(botao, 'tg-button ausente do manifesto');
  assert.equal(botao.name, 'TgButton');
  assert.equal(botao.customElement, true);
});

test('CT-17.07: propriedades e atributos são exatamente os do contrato, com tipo e padrão', () => {
  const atributos = botao.attributes.map((a) => ({ propriedade: a.fieldName, atributo: a.name, tipo: a.type.text, padrao: a.default }));
  // A ordem não é contrato: as propriedades herdadas da base compartilhada (HIST-31) vêm depois das próprias no manifesto.
  const porNome = (a, b) => a.propriedade.localeCompare(b.propriedade);
  assert.deepEqual([...atributos].sort(porNome), [...CONTRATO].sort(porNome));
  const publicos = botao.members.filter((m) => m.kind === 'field' && m.privacy !== 'private' && m.privacy !== 'protected' && !m.static).map((m) => m.name);
  assert.deepEqual([...publicos].sort(), CONTRATO.map((c) => c.propriedade).sort());
});

test('CT-17.07: slot padrão, parts base e label, sem eventos e sem métodos próprios', () => {
  assert.deepEqual(botao.slots.map((s) => s.name), ['']);
  assert.deepEqual(botao.cssParts.map((p) => p.name).sort(), ['base', 'label']);
  assert.equal(botao.events, undefined, 'não pode haver eventos customizados');
  assert.deepEqual(botao.members.filter((m) => m.kind === 'method' && m.privacy !== 'private' && m.privacy !== 'protected' && !m.static), []);
});

test('CT-22.02: as duas propriedades CSS do contrato estão no manifesto, com o padrão', () => {
  const props = botao.cssProperties.map((p) => ({ nome: p.name, padrao: p.default }));
  assert.deepEqual(props, [
    { nome: '--tg-button-radius', padrao: 'var(--tg-radius-md)' },
    { nome: '--tg-button-font-weight', padrao: 'var(--tg-font-weight-medium)' },
  ]);
});

test('CT-17.07: nada fora do escopo da E04 (loading, prefix, suffix, href, name, value)', () => {
  const nomes = JSON.stringify(botao);
  for (const proibido of ['loading', 'prefix', 'suffix', 'href']) assert.equal(nomes.includes(`"name":"${proibido}"`), false, proibido);
  assert.equal(botao.attributes.some((a) => ['name', 'value'].includes(a.name)), false);
});

test('HIST-31: o tg-icon-button publica o padrão do próprio componente (variant = text), em atributo e em campo', () => {
  const icone = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-icon-button');
  const padroes = (lista, chave) => Object.fromEntries(lista.filter((i) => i[chave]).map((i) => [i[chave], i.default]));
  const atributos = padroes(icone.attributes, 'name');
  const campos = padroes(icone.members.filter((m) => m.kind === 'field'), 'attribute');
  assert.equal(atributos['variant'], "'text'");
  assert.equal(campos['variant'], "'text'");
  assert.deepEqual(
    { color: atributos['color'], size: atributos['size'], type: atributos['type'], disabled: atributos['disabled'] },
    { color: "'primary'", size: "'md'", type: "'button'", disabled: 'false' },
  );
  assert.deepEqual(Object.keys(atributos).sort(), Object.keys(campos).sort(), 'atributos e campos descrevem as mesmas propriedades');
});

// HIST-32 (contrato DA-47, seção 2): o tg-text-input no manifesto, com as tags de formulário que alimentam os adaptadores (DA-47c).
test('HIST-32: o manifesto descreve o tg-text-input com a API do contrato, as tags de formulário e só eventos nativos', () => {
  const campo = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-text-input');
  assert.ok(campo, 'tg-text-input ausente do manifesto');
  assert.equal(campo.name, 'TgTextInput');
  const atributos = Object.fromEntries(campo.attributes.map((a) => [a.name, a.default]));
  assert.deepEqual(atributos, {
    value: "''",
    type: "'text'",
    placeholder: "''",
    autocomplete: undefined,
    inputmode: undefined,
    readonly: 'false',
    minlength: undefined,
    maxlength: undefined,
    pattern: undefined,
    name: "''",
    label: "''",
    'label-hidden': 'false',
    hint: "''",
    'error-message': "''",
    'accessible-description': "''",
    invalid: 'false',
    required: 'false',
    disabled: 'false',
  });
  assert.deepEqual(campo.formulario, { valor: 'value', evento: 'input' });
  assert.deepEqual(campo.events.map((e) => e.name).sort(), ['change', 'input']);
  assert.equal(campo.events.some((e) => e.name.startsWith('tg-')), false, 'evento tg-* é proibido (DA-08)');
  assert.deepEqual(campo.cssParts.map((p) => p.name).sort(), ['error', 'hint', 'input', 'label']);
  assert.deepEqual(campo.cssProperties.map((p) => p.name), ['--tg-field-radius']);
  const metodos = campo.members.filter((m) => m.kind === 'method' && m.privacy !== 'private' && m.privacy !== 'protected' && !m.static).map((m) => m.name);
  for (const esperado of ['select', 'setSelectionRange', 'checkValidity', 'reportValidity', 'setCustomValidity']) assert.ok(metodos.includes(esperado), esperado);
});

// HIST-33 (DA-47d, condição 1): a divisão da base em CampoBase e CampoValidavel não muda a API pública do tg-text-input.
// `fixtures/text-input-api.json` é a API do manifesto antes da divisão (atributos, membros públicos, eventos, parts, variáveis CSS
// e a tag de formulário). A ordem não é contrato; as classes internas não saem do pacote.
test('DA-47d: o manifesto do tg-text-input é idêntico ao anterior à divisão da base', async () => {
  const esperado = JSON.parse(await readFile(new URL('./fixtures/text-input-api.json', import.meta.url), 'utf8'));
  const campo = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-text-input');
  const por = (a, b) => a.name.localeCompare(b.name);
  const atual = {
    atributos: campo.attributes.map((a) => ({ name: a.name, fieldName: a.fieldName, tipo: a.type?.text, padrao: a.default, descricao: a.description })).sort(por),
    membrosPublicos: campo.members
      .filter((x) => x.privacy !== 'private' && x.privacy !== 'protected')
      .map((x) => ({ kind: x.kind, name: x.name, static: !!x.static, tipo: x.type?.text, padrao: x.default, descricao: x.description }))
      .sort(por),
    eventos: campo.events.map((e) => ({ name: e.name, descricao: e.description })).sort(por),
    parts: campo.cssParts.map((p) => ({ name: p.name, descricao: p.description })).sort(por),
    propriedadesCss: campo.cssProperties.map((p) => ({ name: p.name, padrao: p.default, descricao: p.description })).sort(por),
    formulario: campo.formulario,
    slots: campo.slots ?? null,
  };
  assert.deepEqual(JSON.parse(JSON.stringify(atual)), esperado);
});

// HIST-39 (DA-49a, condição 1): a extração do conversor de atributos para `src/atributos.ts` não muda a API pública do tg-text.
// `fixtures/text-api.json` é a API do manifesto antes da extração (mesma forma da fixture do tg-text-input).
test('DA-49a: o manifesto do tg-text é idêntico ao anterior à extração do conversor', async () => {
  const esperado = JSON.parse(await readFile(new URL('./fixtures/text-api.json', import.meta.url), 'utf8'));
  const el = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-text');
  const por = (a, b) => a.name.localeCompare(b.name);
  const atual = {
    atributos: (el.attributes ?? []).map((a) => ({ name: a.name, fieldName: a.fieldName, tipo: a.type?.text, padrao: a.default, descricao: a.description })).sort(por),
    membrosPublicos: el.members
      .filter((x) => x.privacy !== 'private' && x.privacy !== 'protected')
      .map((x) => ({ kind: x.kind, name: x.name, static: !!x.static, tipo: x.type?.text, padrao: x.default, descricao: x.description }))
      .sort(por),
    eventos: (el.events ?? []).map((e) => ({ name: e.name, descricao: e.description })).sort(por),
    parts: (el.cssParts ?? []).map((p) => ({ name: p.name, descricao: p.description })).sort(por),
    propriedadesCss: (el.cssProperties ?? []).map((p) => ({ name: p.name, padrao: p.default, descricao: p.description })).sort(por),
    formulario: el.formulario,
    slots: el.slots ?? null,
  };
  assert.deepEqual(JSON.parse(JSON.stringify(atual)), esperado);
});

// HIST-33 (Arquiteto): `properties` e `styles` do Lit são detalhe de implementação; nenhum elemento os expõe na API (tabela, adaptadores).
test('nenhum elemento expõe properties nem styles como membro público no manifesto', () => {
  const elementos = manifesto.modules.flatMap((m) => m.declarations ?? []).filter((d) => d.customElement);
  assert.ok(elementos.length >= 8, 'elementos ausentes do manifesto');
  for (const el of elementos) {
    const indevidos = (el.members ?? []).filter((m) => ['properties', 'styles'].includes(m.name) && m.privacy !== 'private' && m.privacy !== 'protected');
    assert.deepEqual(indevidos.map((m) => m.name), [], `${el.tagName} expõe membros internos do Lit`);
  }
});

// HIST-35 (contrato, seção 5): o Switch aplica o efeito na hora e não é um campo a validar; a API sai do manifesto, que lê as propriedades herdadas.
test('HIST-35: o manifesto do tg-switch tem checked, value, name, disabled, label e dicas, e nenhum required, invalid ou errorMessage', () => {
  const sw = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-switch');
  assert.ok(sw, 'tg-switch ausente do manifesto');
  assert.deepEqual(sw.attributes.map((a) => a.name).sort(), ['accessible-description', 'checked', 'disabled', 'hint', 'label', 'label-hidden', 'name', 'value']);
  const campos = sw.members.filter((m) => m.kind === 'field' && m.privacy !== 'private' && m.privacy !== 'protected' && !m.static).map((m) => m.name);
  for (const proibido of ['required', 'invalid', 'errorMessage']) assert.equal(campos.includes(proibido), false, proibido);
  assert.deepEqual(sw.cssParts.map((p) => p.name).sort(), ['hint', 'label', 'state', 'thumb', 'track']);
});

// HIST-34 (contrato, seção 4): API do grupo e da opção.
test('HIST-34: o manifesto do tg-radio-group e do tg-radio traz a API do contrato', () => {
  const todos = manifesto.modules.flatMap((m) => m.declarations ?? []);
  const grupo = todos.find((d) => d.tagName === 'tg-radio-group');
  const radio = todos.find((d) => d.tagName === 'tg-radio');
  assert.ok(grupo && radio, 'tg-radio-group e tg-radio no manifesto');
  assert.deepEqual(
    grupo.attributes.map((a) => a.name).sort(),
    ['accessible-description', 'disabled', 'error-message', 'hint', 'invalid', 'label', 'label-hidden', 'name', 'orientation', 'required', 'value'],
  );
  assert.deepEqual(grupo.cssParts.map((p) => p.name).sort(), ['error', 'group', 'hint', 'label']);
  assert.deepEqual(grupo.formulario, { valor: 'value', evento: 'change' });
  assert.deepEqual(radio.attributes.map((a) => a.name).sort(), ['checked', 'disabled', 'label', 'value']);
  assert.deepEqual(radio.cssParts.map((p) => p.name).sort(), ['control', 'label']);
  assert.deepEqual(radio.slots.map((s) => s.name), ['']);
  const campos = radio.members.filter((m) => m.kind === 'field' && m.privacy !== 'private' && m.privacy !== 'protected' && !m.static).map((m) => m.name);
  assert.equal(campos.includes('name'), false, 'o tg-radio não tem name (é do grupo)');
  assert.deepEqual([...campos].sort(), ['checked', 'disabled', 'label', 'value']);
});

// HIST-39: contrato público do tg-chip (DA-49a).
test('HIST-39: o manifesto do tg-chip traz atributos, parts, eventos e variável CSS do contrato', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const chip = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-chip');
  assert.ok(chip, 'tg-chip ausente do manifesto');
  assert.deepEqual(chip.attributes.map((a) => a.name).sort(), ['disabled', 'label', 'removable', 'selectable', 'selected', 'size', 'variant']);
  assert.deepEqual(chip.cssParts.map((p) => p.name).sort(), ['base', 'label', 'remove']);
  assert.deepEqual(chip.events.map((e) => e.name).sort(), ['change', 'tg-remove']);
  assert.deepEqual(chip.cssProperties.map((c) => c.name), ['--tg-chip-radius']);
});

// HIST-38: contrato público do tg-badge (DA-49a).
test('HIST-38: o manifesto do tg-badge traz atributos, part e variável CSS do contrato, sem eventos', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const badge = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-badge');
  assert.ok(badge, 'tg-badge ausente do manifesto');
  assert.deepEqual(badge.attributes.map((a) => a.name).sort(), ['accessible-label', 'color', 'count', 'label', 'max', 'size']);
  assert.deepEqual(badge.cssParts.map((p) => p.name), ['base']);
  assert.deepEqual(badge.events ?? [], []);
  assert.deepEqual(badge.cssProperties.map((c) => c.name), ['--tg-badge-radius']);
});

// HIST-40: contrato público do tg-progress (DA-49).
test('HIST-40: o manifesto do tg-progress traz atributos e parts do contrato, sem eventos nem variável CSS', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const progress = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-progress');
  assert.ok(progress, 'tg-progress ausente do manifesto');
  assert.deepEqual(progress.attributes.map((a) => a.name).sort(), ['label', 'size', 'value']);
  assert.deepEqual(progress.cssParts.map((p) => p.name).sort(), ['indicator', 'track']);
  assert.deepEqual(progress.events ?? [], []);
  assert.deepEqual(progress.cssProperties ?? [], []);
});

// HIST-41: contrato público do tg-skeleton (DA-49/49a).
test('HIST-41: o manifesto do tg-skeleton traz atributos, part e variável CSS do contrato, sem eventos', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const skeleton = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-skeleton');
  assert.ok(skeleton, 'tg-skeleton ausente do manifesto');
  assert.deepEqual(skeleton.attributes.map((a) => a.name).sort(), ['lines', 'variant']);
  assert.deepEqual(skeleton.cssParts.map((p) => p.name), ['base']);
  assert.deepEqual(skeleton.events ?? [], []);
  assert.deepEqual(skeleton.cssProperties.map((c) => c.name), ['--tg-skeleton-radius']);
});

// HIST-48: contrato público do tg-box (DA-52c).
test('HIST-48: o manifesto do tg-box traz só padding e surface, sem parts, eventos nem variável CSS', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const box = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-box');
  assert.ok(box, 'tg-box ausente do manifesto');
  assert.deepEqual(box.attributes.map((a) => a.name).sort(), ['padding', 'surface']);
  assert.deepEqual(box.cssParts ?? [], []);
  assert.deepEqual(box.events ?? [], []);
  assert.deepEqual(box.cssProperties ?? [], []);
});

// HIST-49: contrato público do tg-stack (DA-52).
test('HIST-49: o manifesto do tg-stack traz os cinco atributos, sem parts, eventos nem variável CSS', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const stack = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-stack');
  assert.ok(stack, 'tg-stack ausente do manifesto');
  assert.deepEqual(stack.attributes.map((a) => a.name).sort(), ['align', 'direction', 'gap', 'justify', 'wrap']);
  assert.deepEqual(stack.cssParts ?? [], []);
  assert.deepEqual(stack.events ?? [], []);
  assert.deepEqual(stack.cssProperties ?? [], []);
});

// HIST-52: contrato público do tg-surface (DA-52).
test('HIST-52: o manifesto do tg-surface traz elevation, padding e surface, a variável --tg-surface-radius, sem parts nem eventos', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const surface = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-surface');
  assert.ok(surface, 'tg-surface ausente do manifesto');
  assert.deepEqual(surface.attributes.map((a) => a.name).sort(), ['elevation', 'padding', 'surface']);
  assert.deepEqual(surface.cssParts ?? [], []);
  assert.deepEqual(surface.events ?? [], []);
  assert.deepEqual((surface.cssProperties ?? []).map((c) => c.name), ['--tg-surface-radius']);
});

// HIST-50: contrato público do tg-grid e do tg-grid-item (DA-52).
test('HIST-50: o manifesto do Grid traz só columns, gap e span, sem parts, eventos nem variável CSS', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  for (const [tag, atributos] of [['tg-grid', ['columns', 'gap']], ['tg-grid-item', ['span']]]) {
    const elemento = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === tag);
    assert.ok(elemento, `${tag} ausente do manifesto`);
    assert.deepEqual(elemento.attributes.map((a) => a.name).sort(), atributos);
    assert.deepEqual([elemento.cssParts ?? [], elemento.events ?? [], elemento.cssProperties ?? []], [[], [], []]);
  }
});

test('HIST-55: o manifesto do tg-checkbox-group traz a API do contrato, com value em lista e sem atributo value', () => {
  const grupo = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-checkbox-group');
  assert.ok(grupo, 'tg-checkbox-group no manifesto');
  const atributos = grupo.attributes.map((a) => a.name);
  for (const nome of ['name', 'label', 'required', 'disabled', 'orientation', 'select-all', 'hint', 'error-message']) assert.ok(atributos.includes(nome), nome);
  assert.ok(!atributos.includes('value'));
  assert.equal(grupo.members.find((m) => m.name === 'value').type.text, 'string[]');
  assert.deepEqual(grupo.cssParts.map((p) => p.name).sort(), ['error', 'group', 'hint', 'label', 'select-all']);
  assert.deepEqual(grupo.events.map((e) => e.name).sort(), ['change', 'input']);
  assert.deepEqual(grupo.formulario, { valor: 'value', evento: 'change' });
});

// HIST-53: contrato público do tg-password-input (DA-54) e a prova de que a base interna CampoDeTexto não vaza (como no #71).
test('HIST-53: o manifesto do tg-password-input traz revealed e os atributos do campo, sem type nem inputmode, com a part toggle', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const senha = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-password-input');
  assert.ok(senha, 'tg-password-input ausente do manifesto');
  assert.deepEqual(senha.attributes.map((a) => a.name).sort(), ['accessible-description', 'autocomplete', 'disabled', 'error-message', 'hint', 'invalid', 'label', 'label-hidden', 'maxlength', 'minlength', 'name', 'pattern', 'placeholder', 'readonly', 'required', 'revealed', 'value']);
  assert.deepEqual((senha.cssParts ?? []).map((p) => p.name).sort(), ['error', 'hint', 'input', 'label', 'toggle']);
  assert.deepEqual((senha.events ?? []).map((e) => e.name).sort(), ['change', 'input']);
  assert.deepEqual(senha.formulario, { valor: 'value', evento: 'input' });
});

test('HIST-53: a classe interna CampoDeTexto não aparece como elemento nem tem membro público exposto além dos de campo', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const declaracoes = manifesto.modules.flatMap((m) => m.declarations ?? []);
  const base = declaracoes.find((d) => d.name === 'CampoDeTexto');
  if (base) assert.ok(!base.tagName && !base.customElement, 'CampoDeTexto não é um elemento');
  for (const tag of ['tg-text-input', 'tg-password-input']) {
    const el = declaracoes.find((d) => d.tagName === tag);
    const publicos = el.members.filter((m) => m.privacy !== 'private' && m.privacy !== 'protected' && !m.static && !m.name.startsWith('_') && m.name !== 'constructor').map((m) => m.name);
    const internos = publicos.filter((n) => ['controle', 'internals', 'mensagens', 'renderizarInput', 'renderizarCampo', 'sincronizarValidade', 'marcarInteracao', 'aoRedefinir', 'aoRestaurar', 'desativado', 'comErro', 'idsDeDescricao', 'recriarChange'].includes(n));
    assert.deepEqual(internos, [], `${tag} vazou membro interno da base`);
  }
  const senha = declaracoes.find((d) => d.tagName === 'tg-password-input');
  assert.ok(!senha.members.some((m) => m.name === 'type' || m.name === 'inputmode'), 'o Password não tem type nem inputmode');
});

// HIST-51: contrato público do tg-container (DA-52 e 52a).
test('HIST-51: o manifesto do tg-container traz só size e a --tg-container-max-width', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const elemento = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-container');
  assert.ok(elemento, 'tg-container ausente do manifesto');
  assert.deepEqual(elemento.attributes.map((a) => a.name), ['size']);
  assert.deepEqual(elemento.cssProperties.map((p) => p.name), ['--tg-container-max-width']);
  assert.deepEqual([elemento.cssParts ?? [], elemento.events ?? []], [[], []]);
});
