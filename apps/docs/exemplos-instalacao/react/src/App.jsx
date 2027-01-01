import { useState } from 'react';
import { TgButton, TgChip } from '@auronforge/tangerine-react';

export function App() {
  const [filtros, setFiltros] = useState(['Design', 'Código']);
  return (
    <>
      <TgButton color="primary" variant="filled" label="Salvar" />
      {/* O chip não se remove sozinho: o evento tg-remove chega como onRemove e a lista do produto decide. */}
      {filtros.map((filtro) => (
        <TgChip key={filtro} label={filtro} removable onRemove={() => setFiltros((atuais) => atuais.filter((f) => f !== filtro))} />
      ))}
    </>
  );
}
