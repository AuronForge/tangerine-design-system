import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TgButton, TgTextInput } from '@auronforge/tangerine-react';

// Formulário com React Hook Form. O TgTextInput é controlado: o Controller passa `value` e o estado é atualizado no `onInput`.
// O `onBlur` marca o campo como tocado e o `ref` deixa o React Hook Form focar o campo com erro. O TgButton envia (type="submit").
export function App() {
  const { control, handleSubmit } = useForm({ defaultValues: { nome: '' } });
  const [enviado, setEnviado] = useState('');

  return (
    <form onSubmit={handleSubmit((dados) => setEnviado(dados.nome))} noValidate>
      <Controller
        name="nome"
        control={control}
        rules={{ required: 'Informe o nome' }}
        render={({ field, fieldState }) => (
          <TgTextInput
            label="Nome"
            name={field.name}
            value={field.value}
            onInput={(e) => field.onChange(e.currentTarget.value)}
            onBlur={field.onBlur}
            ref={field.ref}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <TgButton type="submit" color="primary" variant="filled" label="Salvar" />
      <p role="status">{enviado && `Enviado: ${enviado}`}</p>
    </form>
  );
}
