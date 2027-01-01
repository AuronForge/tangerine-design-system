// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.
import { Directive, DoCheck, ElementRef, Injector, forwardRef, inject, output } from '@angular/core';
import { ControlContainer, ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';

/** Campo do Tangerine como a diretiva o enxerga: a propriedade do valor e o que o formulário escreve. */
type CampoTangerine = HTMLElement & { value?: string; checked?: boolean; disabled: boolean; invalid: boolean };

/**
 * Integra `<tg-password-input>`, `<tg-radio-group>`, `<tg-text-input>` com `formControl`, `formControlName` e `ngModel` (ControlValueAccessor).
 * Sem Forms, a saída `valueChange` faz o `[(value)]` funcionar: ela só repassa o evento de cada elemento (`input` no `<tg-password-input>`, `change` no `<tg-radio-group>`, `input` no `<tg-text-input>`), sem criar evento novo no DOM.
 * Com um controle, escreve `invalid` no campo quando o controle é inválido e foi tocado ou o formulário foi enviado.
 */
@Directive({
  selector: "tg-password-input[formControlName], tg-password-input[formControl], tg-password-input[ngModel], tg-password-input[value], tg-radio-group[formControlName], tg-radio-group[formControl], tg-radio-group[ngModel], tg-radio-group[value], tg-text-input[formControlName], tg-text-input[formControl], tg-text-input[ngModel], tg-text-input[value]",
  standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TgValueAccessor), multi: true }],
  host: { '(input)': "aoEvento('input')", '(change)': "aoEvento('change')", '(focusout)': 'aoTocar($event)' },
})
export class TgValueAccessor implements ControlValueAccessor, DoCheck {
  private readonly elemento = inject<ElementRef<CampoTangerine>>(ElementRef).nativeElement;
  private readonly injetor = inject(Injector);
  /** Valor atual do campo, a cada evento do elemento. */
  readonly valueChange = output<string>();
  private aoMudar: (valor: string) => void = () => undefined;
  private aoTocarRegistrado: () => void = () => undefined;

  writeValue(valor: string | null): void {
    this.elemento.value = valor ?? '';
  }
  registerOnChange(fn: (valor: string) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocarRegistrado = fn;
  }
  setDisabledState(desabilitado: boolean): void {
    this.elemento.disabled = desabilitado;
  }

  private readonly eventoDoElemento = { "tg-password-input": "input", "tg-radio-group": "change", "tg-text-input": "input" }[this.elemento.localName];
  /** @internal */
  aoEvento(tipo: string): void {
    if (tipo === this.eventoDoElemento) this.aoAlterar();
  }
  /** @internal */
  aoAlterar(): void {
    const valor = this.elemento.value as string;
    this.aoMudar(valor);
    this.valueChange.emit(valor);
  }
  /** Só conta como "tocado" quando o foco sai do elemento: ir do campo para o botão interno (como o de mostrar a senha) não é sair. @internal */
  aoTocar(evento?: FocusEvent): void {
    const destino = evento?.relatedTarget as Node | null | undefined;
    if (destino && (destino === this.elemento || this.elemento.contains(destino))) return;
    this.aoTocarRegistrado();
  }

  /** Com um controle, o erro aparece quando o controle é inválido e foi tocado ou o formulário foi enviado (o `:user-invalid` do Angular). */
  ngDoCheck(): void {
    const controle = this.injetor.get(NgControl, null, { optional: true, self: true })?.control;
    if (!controle || !('invalid' in this.elemento)) return; // o Switch não tem `invalid`
    const formulario = this.injetor.get(ControlContainer, null, { optional: true })?.formDirective as { submitted?: boolean } | null | undefined;
    const invalido = !!controle.invalid && (controle.touched || !!formulario?.submitted);
    if (this.elemento.invalid !== invalido) this.elemento.invalid = invalido;
  }
}

/**
 * Integra `<tg-checkbox>`, `<tg-switch>` com `formControl`, `formControlName` e `ngModel` (ControlValueAccessor).
 * Sem Forms, a saída `checkedChange` faz o `[(checked)]` funcionar: ela só repassa o evento `change` do elemento, sem criar evento novo no DOM.
 * Com um controle, escreve `invalid` no campo quando o controle é inválido e foi tocado ou o formulário foi enviado.
 */
@Directive({
  selector: "tg-checkbox[formControlName], tg-checkbox[formControl], tg-checkbox[ngModel], tg-checkbox[checked], tg-switch[formControlName], tg-switch[formControl], tg-switch[ngModel], tg-switch[checked]",
  standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TgCheckedAccessor), multi: true }],
  host: { '(change)': 'aoAlterar()', '(focusout)': 'aoTocar($event)' },
})
export class TgCheckedAccessor implements ControlValueAccessor, DoCheck {
  private readonly elemento = inject<ElementRef<CampoTangerine>>(ElementRef).nativeElement;
  private readonly injetor = inject(Injector);
  /** Valor atual do campo, a cada `change`. */
  readonly checkedChange = output<boolean>();
  private aoMudar: (valor: boolean) => void = () => undefined;
  private aoTocarRegistrado: () => void = () => undefined;

  writeValue(valor: boolean | null): void {
    this.elemento.checked = valor ?? false;
  }
  registerOnChange(fn: (valor: boolean) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocarRegistrado = fn;
  }
  setDisabledState(desabilitado: boolean): void {
    this.elemento.disabled = desabilitado;
  }

  /** @internal */
  aoAlterar(): void {
    const valor = this.elemento.checked as boolean;
    this.aoMudar(valor);
    this.checkedChange.emit(valor);
  }
  /** Só conta como "tocado" quando o foco sai do elemento: ir do campo para o botão interno (como o de mostrar a senha) não é sair. @internal */
  aoTocar(evento?: FocusEvent): void {
    const destino = evento?.relatedTarget as Node | null | undefined;
    if (destino && (destino === this.elemento || this.elemento.contains(destino))) return;
    this.aoTocarRegistrado();
  }

  /** Com um controle, o erro aparece quando o controle é inválido e foi tocado ou o formulário foi enviado (o `:user-invalid` do Angular). */
  ngDoCheck(): void {
    const controle = this.injetor.get(NgControl, null, { optional: true, self: true })?.control;
    if (!controle || !('invalid' in this.elemento)) return; // o Switch não tem `invalid`
    const formulario = this.injetor.get(ControlContainer, null, { optional: true })?.formDirective as { submitted?: boolean } | null | undefined;
    const invalido = !!controle.invalid && (controle.touched || !!formulario?.submitted);
    if (this.elemento.invalid !== invalido) this.elemento.invalid = invalido;
  }
}
