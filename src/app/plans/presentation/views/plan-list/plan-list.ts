import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Plan } from '../../../domain/model/plan.entity';
import { PlanStore } from '../../../application/plan.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-plan-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule
  ],
  templateUrl: './plan-list.html',
  styleUrl: './plan-list.css'
})
export class PlanList implements OnInit {
  private readonly store = inject(PlanStore);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  plans$: Observable<Plan[]> = this.store.plans$;
  selectedPlan$: Observable<Plan | null> = this.store.selectedPlan$;
  loading$: Observable<boolean> = this.store.loading$;

  ngOnInit(): void {
    this.store.loadPlans();
  }

  selectPlan(plan: Plan, collapse = false): void {
    this.store.selectPlan(collapse ? null : plan);
  }

  getFormattedDuration(plan: Plan): string {
    const durationKey = `plans.${plan.duration}`;
    return this.translate.instant(durationKey) || plan.duration;
  }

  getFormattedPrice(plan: Plan): string {
    return new Intl.NumberFormat(this.translate.getCurrentLang() === 'en' ? 'en-US' : 'es-PE', { style: 'currency', currency: plan.currency || 'USD', currencyDisplay: 'code', minimumFractionDigits: 2 }).format(plan.price);
  }

  onPayment(plan: Plan): void {
    if (!plan || !plan.id) {
      console.error('No se puede navegar: plan o plan.id es null/undefined', plan);
      return;
    }
    this.router.navigate(['/plan/payment', plan.id]);
  }
}
