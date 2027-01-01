/** Escala de espaçamento dos componentes de layout (DA-52): cada nome vale o token `--tg-space-{nome}`, e `none` vale 0. */
export type TgSpace = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ESPACOS: readonly TgSpace[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl'];
