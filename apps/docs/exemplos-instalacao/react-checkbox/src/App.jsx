import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TgButton, TgCheckbox } from '@auronforge/tangerine-react';

// Formulário com React Hook Form. O TgCheckbox é controlado: o Controller passa `checked` e o estado é atualizado no `onInput`.
// `required` exige o aceite, e o erro aparece depois do envio. O `ref` deixa o React Hook Form focar o campo com erro.
export function App() {
  const { control, handleSubmit } = useForm({ defaultValues: { aceito: false, novidades: false } });
  const [enviado, setEnviado] = useState('');

  return (
    <form onSubmit={handleSubmit((dados) => setEnviado(`Aceito${dados.novidades ? ' com novidades' : ''}`))} noValidate>
      <Controller
        name="aceito"
        control={control}
        rules={{ required: 'Aceite os termos para continuar' }}
        render={({ field, fieldState }) => (
          <TgCheckbox
            label="Aceito os termos"
            name={field.name}
            checked={field.value}
            onInput={(e) => field.onChange(e.currentTarget.checked)}
            onBlur={field.onBlur}
            ref={field.ref}
            invalid={fieldState.invalid}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="novidades"
        control={control}
        render={({ field }) => (
          <TgCheckbox label="Receber novidades" name={field.name} checked={field.value} onInput={(e) => field.onChange(e.currentTarget.checked)} />
        )}
      />
      <TgButton type="submit" color="primary" variant="filled" label="Salvar" />
      <p role="status">{enviado && `Enviado: ${enviado}`}</p>
    </form>
  );
}
