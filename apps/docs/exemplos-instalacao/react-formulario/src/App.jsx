import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { TgButton } from '@auronforge/tangerine-react';

// Formulário com React Hook Form. O campo é um <input> nativo; o TgButton envia o formulário (type="submit").
export function App() {
  const { register, handleSubmit } = useForm({ defaultValues: { nome: '' } });
  const [enviado, setEnviado] = useState('');

  return (
    <form onSubmit={handleSubmit((dados) => setEnviado(dados.nome))}>
      <label>
        Nome
        <input {...register('nome')} />
      </label>
      <TgButton type="submit" color="primary" variant="filled" label="Salvar" />
      <p role="status">{enviado && `Enviado: ${enviado}`}</p>
    </form>
  );
}
