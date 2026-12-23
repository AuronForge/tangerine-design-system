// Paridade das páginas nos três idiomas (HIST-15): pt-BR na raiz, `en/` e `es/` com o mesmo caminho relativo.
import { readdir } from 'node:fs/promises';
import path from 'node:path';

export const IDIOMAS = ['pt', 'en', 'es'];
const PASTA_DO_IDIOMA = { pt: '', en: 'en', es: 'es' };

async function listar(pasta) {
  const achados = [];
  for (const entrada of await readdir(pasta, { withFileTypes: true })) {
    const caminho = path.join(pasta, entrada.name);
    if (entrada.isDirectory()) achados.push(...(await listar(caminho)).map((f) => path.join(entrada.name, f)));
    else if (/\.mdx?$/.test(entrada.name)) achados.push(entrada.name);
  }
  return achados;
}

/** Páginas por idioma, com o caminho relativo ao idioma (sem o prefixo `en/` ou `es/`). */
export async function paginasPorIdioma(raiz) {
  const todas = (await listar(raiz)).map((f) => f.split(path.sep).join('/'));
  const resultado = { pt: new Set(), en: new Set(), es: new Set() };
  for (const arquivo of todas) {
    const [primeiro, ...resto] = arquivo.split('/');
    if (primeiro === 'en' || primeiro === 'es') resultado[primeiro].add(resto.join('/'));
    else resultado.pt.add(arquivo);
  }
  return resultado;
}

/** Páginas que não existem nos três idiomas: `[{ pagina, faltam: ['en', ...] }]`, vazio quando há paridade. */
export async function paginasSemParidade(raiz) {
  const porIdioma = await paginasPorIdioma(raiz);
  const todas = new Set(IDIOMAS.flatMap((i) => [...porIdioma[i]]));
  return [...todas].sort().flatMap((pagina) => {
    const faltam = IDIOMAS.filter((i) => !porIdioma[i].has(pagina));
    return faltam.length ? [{ pagina, faltam }] : [];
  });
}
export { PASTA_DO_IDIOMA };
