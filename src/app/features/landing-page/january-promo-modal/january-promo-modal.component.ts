import {
  Component,
  OnInit,
  PLATFORM_ID,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { PrimaryButtonComponent } from '../../../shared/components/primary-button.component';

@Component({
  selector: 'app-january-promo-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PrimaryButtonComponent],
  template: `
    <div
      class="promo-backdrop"
      *ngIf="isOpen()"
      (click)="close()"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-title"
    >
      <div
        class="promo-card"
        [class.is-form-step]="step() === 'form'"
        (click)="$event.stopPropagation()"
      >
        <button
          type="button"
          class="close-btn"
          aria-label="Fechar aviso"
          (click)="close()"
        >
          ✕
        </button>

        <!-- ETAPA 1: AVISO DE VAGAS LIMITADAS -->
        <ng-container *ngIf="step() === 'announcement'">
          <span class="badge">Vagas Limitadas • Janeiro 2027</span>

          <h2 id="promo-title">
            Sua mudança em <span>2027</span> começa agora
          </h2>

          <p class="description">
            As inscrições para novos alunos da turma de <strong>janeiro</strong> já estão abertas.
            As vagas são limitadas para manter o acompanhamento de perto e a qualidade dos treinos.
            <strong>Garanta sua reserva antecipada</strong> antes que encerrem.
          </p>

          <ul class="highlights">
            <li>Reserva antecipada sem perder tempo na fila de janeiro</li>
            <li>Atendimento direto pelo WhatsApp oficial</li>
            <li>Acompanhamento profissional desde o primeiro treino</li>
          </ul>

          <div class="actions">
            <app-primary-button
              type="button"
              variant="solid"
              [fullWidth]="true"
              (clicked)="goToForm()"
            >
              Reservar Minha Vaga
            </app-primary-button>

            <button type="button" class="secondary-link" (click)="close()">
              Agora não, quero ver o site primeiro
            </button>
          </div>
        </ng-container>

        <!-- ETAPA 2: FICHA DE RESERVA PARA JANEIRO / 2027 -->
        <ng-container *ngIf="step() === 'form'">
          <div class="form-header">
            
            <span class="badge badge-compact">Reserva Janeiro 2027</span>
            <h2 id="promo-title" class="form-title">Ficha de Pré-Reserva</h2>
            <p class="form-subtitle">
              Preencha seus dados para enviarmos sua solicitação de vaga direto no WhatsApp.
            </p>
          </div>

          <form [formGroup]="reservationForm" (ngSubmit)="submitReservation()" class="reservation-form" novalidate>
            <div class="form-group">
              <label for="resFullName">Nome completo *</label>
              <input
                id="resFullName"
                type="text"
                formControlName="fullName"
                placeholder="Digite seu nome completo"
                [class.invalid]="isFieldInvalid('fullName')"
              />
              <small class="error-msg" *ngIf="isFieldInvalid('fullName')">
                Informe seu nome completo (mínimo 3 caracteres).
              </small>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="resPhone">Telefone / WhatsApp *</label>
                <input
                  id="resPhone"
                  type="tel"
                  formControlName="phone"
                  placeholder="(91) 98888-7777"
                  [class.invalid]="isFieldInvalid('phone')"
                />
                <small class="error-msg" *ngIf="isFieldInvalid('phone')">
                  Informe um telefone válido com DDD.
                </small>
              </div>

              <div class="form-group">
                <label for="resAge">Idade *</label>
                <input
                  id="resAge"
                  type="number"
                  min="12"
                  max="110"
                  formControlName="age"
                  placeholder="Ex: 28"
                  [class.invalid]="isFieldInvalid('age')"
                />
                <small class="error-msg" *ngIf="isFieldInvalid('age')">
                  Informe uma idade válida.
                </small>
              </div>
            </div>

            <div class="form-group">
              <label for="resAddress">Endereço *</label>
              <input
                id="resAddress"
                type="text"
                formControlName="address"
                placeholder="Rua, número e bairro"
                [class.invalid]="isFieldInvalid('address')"
              />
              <small class="error-msg" *ngIf="isFieldInvalid('address')">
                Informe seu endereço completo ou bairro.
              </small>
            </div>

            <div class="form-group">
              <label for="resGoal">Objetivo *</label>
              <select
                id="resGoal"
                formControlName="goal"
                [class.invalid]="isFieldInvalid('goal')"
              >
                <option value="" disabled>Selecione seu objetivo...</option>
                <option value="Hipertrofia / Ganho de massa muscular">Hipertrofia / Ganho de massa muscular</option>
                <option value="Emagrecimento e definição">Emagrecimento e definição</option>
                <option value="Condicionamento físico e resistência">Condicionamento físico e resistência</option>
                <option value="Saúde, disposição e qualidade de vida">Saúde, disposição e qualidade de vida</option>
                <option value="Iniciante na musculação / Aulas coletivas">Iniciante na musculação / Aulas coletivas</option>
              </select>
              <small class="error-msg" *ngIf="isFieldInvalid('goal')">
                Selecione seu objetivo principal.
              </small>
            </div>

            <div class="form-group">
              <label>Horário de preferência *</label>
              <div class="shift-selector" role="radiogroup" aria-label="Horário de preferência">
                <button
                  *ngFor="let shift of shifts"
                  type="button"
                  class="shift-option"
                  [class.active]="reservationForm.controls.preferredShift.value === shift"
                  (click)="selectShift(shift)"
                >
                  {{ shift }}
                </button>
              </div>
            </div>

            <div class="submit-wrapper">
              <app-primary-button
                type="submit"
                variant="solid"
                [fullWidth]="true"
              >
                Enviar Reserva no WhatsApp
              </app-primary-button>
            </div>
          </form>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .promo-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1100;
      background-color: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      overflow-y: auto;
      animation: fadeIn 0.25s ease-out;
    }

    .promo-card {
      position: relative;
      width: 100%;
      max-width: 470px;
      max-height: calc(100dvh - 2rem);
      overflow-y: auto;
      background-color: var(--color-surface);
      border: 1px solid var(--color-surface-light);
      border-top: 4px solid var(--color-primary);
      border-radius: 14px;
      padding: 2rem 1.75rem 1.5rem;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85);
      text-align: center;
      animation: slideUp 0.3s ease-out;

      &.is-form-step {
        max-width: 500px;
        text-align: left;
        padding: 1.65rem 1.75rem 1.75rem;
      }
    }

    .close-btn {
      position: absolute;
      top: 0.9rem;
      right: 0.9rem;
      width: 2.15rem;
      height: 2.15rem;
      border-radius: 50%;
      border: 1px solid var(--color-surface-light);
      background: rgba(255, 255, 255, 0.04);
      color: var(--color-text-secondary);
      font-size: 0.95rem;
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--color-primary);
        color: var(--color-primary);
        background: rgba(255, 132, 36, 0.1);
      }
    }

    .badge {
      display: inline-block;
      padding: 0.35rem 0.85rem;
      margin-bottom: 1rem;
      border-radius: 999px;
      background: rgba(255, 132, 36, 0.14);
      border: 1px solid rgba(255, 132, 36, 0.4);
      color: var(--color-primary);
      font-family: var(--font-heading);
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;

      &.badge-compact {
        margin-bottom: 0.5rem;
      }
    }

    h2 {
      font-size: 1.75rem;
      line-height: 1.15;
      margin: 0 0 0.85rem;
      color: var(--color-text);

      span {
        color: var(--color-primary);
      }
    }

    .description {
      font-size: 0.95rem;
      line-height: 1.55;
      color: var(--color-text-secondary);
      margin: 0 0 1.25rem;

      strong {
        color: var(--color-text);
      }
    }

    .highlights {
      list-style: none;
      margin: 0 0 1.5rem;
      display: grid;
      gap: 0.55rem;
      text-align: left;
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid var(--color-surface-light);
      border-radius: 10px;
      padding: 0.9rem 1rem;

      li {
        position: relative;
        padding-left: 1.35rem;
        font-size: 0.88rem;
        color: var(--color-text);

        &::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: var(--color-primary);
          font-weight: 700;
        }
      }
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      width: 100%;

      app-primary-button,
      ::ng-deep button {
        width: 100% !important;
      }
    }

    .secondary-link {
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-size: 0.85rem;
      cursor: pointer;
      padding: 0.35rem;
      text-decoration: underline;
      text-underline-offset: 3px;

      &:hover {
        color: var(--color-text);
      }
    }

    /* ESTILOS DA ETAPA 2 (FICHA DE RESERVA) */
    .form-header {
      margin-bottom: 1.15rem;
      padding-right: 2rem;
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      background: transparent;
      border: none;
      color: var(--color-text-secondary);
      font-size: 0.84rem;
      cursor: pointer;
      padding: 0;
      margin-bottom: 0.65rem;

      &:hover {
        color: var(--color-primary);
      }
    }

    .form-title {
      font-size: 1.5rem;
      margin: 0 0 0.3rem;
    }

    .form-subtitle {
      font-size: 0.88rem;
      color: var(--color-text-secondary);
      margin: 0;
      line-height: 1.4;
    }

    .reservation-form {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      width: 100%;
    }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1.45fr 0.75fr;
      gap: 0.8rem;
      width: 100%;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      width: 100%;
      min-width: 0;

      label {
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--color-text);
      }

      input,
      select {
        display: block;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        height: 44px;
        padding: 0 0.85rem;
        background-color: #080808;
        border: 1px solid var(--color-surface-light);
        border-radius: 8px;
        color: var(--color-text);
        font-family: inherit;
        font-size: 0.93rem;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;

        &::placeholder {
          color: #6f6f6f;
        }

        &:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(255, 132, 36, 0.16);
        }

        &.invalid {
          border-color: #ff6b6b;
        }
      }

      select {
        appearance: none;
        padding-right: 2.25rem;
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23FF8424' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 0.85rem center;
        background-size: 14px;
      }
    }

    .shift-selector {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.55rem;
      width: 100%;
    }

    .shift-option {
      height: 42px;
      border-radius: 8px;
      border: 1px solid var(--color-surface-light);
      background-color: #080808;
      color: var(--color-text-secondary);
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        border-color: rgba(255, 132, 36, 0.5);
        color: var(--color-text);
      }

      &.active {
        background-color: rgba(255, 132, 36, 0.16);
        border-color: var(--color-primary);
        color: var(--color-primary);
      }
    }

    .error-msg {
      color: #ff6b6b;
      font-size: 0.78rem;
      line-height: 1.25;
    }

    .submit-wrapper {
      width: 100%;
      margin-top: 0.35rem;

      app-primary-button,
      ::ng-deep button {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @media (max-width: 540px) {
      .promo-backdrop {
        align-items: flex-end;
        padding: 0;
      }

      .promo-card,
      .promo-card.is-form-step {
        max-width: 100%;
        max-height: 92dvh;
        border-radius: 16px 16px 0 0;
        border-left: none;
        border-right: none;
        border-bottom: none;
        padding: 1.5rem 1.2rem 1.65rem;
      }

      h2 {
        font-size: 1.45rem;
      }

      .form-row-2 {
        grid-template-columns: 1fr;
        gap: 0.9rem;
      }

      .form-group input,
      .form-group select {
        font-size: 16px;
      }
    }
  `]
})
export class JanuaryPromoModalComponent implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  private readonly whatsappService = inject(WhatsappService);

  readonly isOpen = signal(false);
  readonly step = signal<'announcement' | 'form'>('announcement');
  readonly shifts: ReadonlyArray<'Manhã' | 'Tarde' | 'Noite'> = ['Manhã', 'Tarde', 'Noite'];

  reservationForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s()+-]{10,16}$/)]],
    age: ['', [Validators.required, Validators.min(12), Validators.max(110)]],
    address: ['', [Validators.required, Validators.minLength(4)]],
    goal: ['', [Validators.required]],
    preferredShift: ['Manhã' as 'Manhã' | 'Tarde' | 'Noite', [Validators.required]]
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    setTimeout(() => {
      this.step.set('announcement');
      this.isOpen.set(true);
    }, 450);
  }

  close(): void {
    this.isOpen.set(false);
  }

  goToForm(): void {
    this.step.set('form');
  }

  selectShift(shift: 'Manhã' | 'Tarde' | 'Noite'): void {
    this.reservationForm.controls.preferredShift.setValue(shift);
  }

  isFieldInvalid(field: 'fullName' | 'phone' | 'age' | 'address' | 'goal'): boolean {
    const control = this.reservationForm.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  submitReservation(): void {
    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    const raw = this.reservationForm.getRawValue();
    this.whatsappService.openJanuaryReservation({
      fullName: raw.fullName.trim(),
      phone: raw.phone.trim(),
      age: raw.age,
      address: raw.address.trim(),
      goal: raw.goal,
      preferredShift: raw.preferredShift
    });

    this.close();
  }
}