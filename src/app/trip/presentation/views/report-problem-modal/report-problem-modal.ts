import { ChangeDetectorRef, Component, ElementRef, Inject, ViewChild, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Vehicle } from '../../../domain/model/vehicle.entity';

import { ProblemReportsApiEndpoint } from '../../../infrastructure/problem-reports-api-endpoint';
import { TripStore } from '../../../application/trip.store';
import { BookingStore } from '../../../../booking/application/booking.store';
import { ActiveBookingService } from '../../../../booking/application/active-booking.service';

export interface ProblemCategory {
  key: string;
  label: string;
  icon: string;
  /** Faults that make it unsafe to keep riding. */
  safety?: boolean;
}

type Step = 0 | 1 | 2;

const MAX_DESCRIPTION = 2000;
const MAX_PHOTO_BYTES = 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-report-problem-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, FormsModule, TranslateModule],
  templateUrl: './report-problem-modal.html',
  styleUrl: './report-problem-modal.css'
})
export class ReportProblemModal {
  readonly maxDescription = MAX_DESCRIPTION;
  readonly steps = ['trip.reportProblem.steps.what', 'trip.reportProblem.steps.details', 'trip.reportProblem.steps.review'];

  step: Step = 0;
  selectedCategories: string[] = [];
  description = '';
  photo: string | undefined;
  photoName = '';
  photoLoading = false;
  dragging = false;
  saving = false;
  submitted: { chargeWaived?: boolean } | null = null;
  error = '';

  @ViewChild('photoInput') private photoInput?: ElementRef<HTMLInputElement>;
  @ViewChild('stepHeading') private stepHeading?: ElementRef<HTMLElement>;

  private tripStore = inject(TripStore);
  private bookingStore = inject(BookingStore);
  private api = inject(ProblemReportsApiEndpoint);
  private activeBooking = inject(ActiveBookingService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private host = inject(ElementRef<HTMLElement>);

  categories: ProblemCategory[] = [
    { key: 'brakes', label: 'trip.reportProblem.categories.brakes', icon: 'front_hand', safety: true },
    { key: 'tires', label: 'trip.reportProblem.categories.tires', icon: 'tire_repair', safety: true },
    { key: 'mechanical', label: 'trip.reportProblem.categories.mechanical', icon: 'build' },
    { key: 'battery', label: 'trip.reportProblem.categories.battery', icon: 'battery_alert' },
    { key: 'lock', label: 'trip.reportProblem.categories.lock', icon: 'lock_open' },
    { key: 'gps', label: 'trip.reportProblem.categories.gps', icon: 'location_off' },
    { key: 'damage', label: 'trip.reportProblem.categories.damage', icon: 'heart_broken', safety: true },
    { key: 'other', label: 'trip.reportProblem.categories.other', icon: 'more_horiz' }
  ];

  constructor(
    public dialogRef: MatDialogRef<ReportProblemModal>,
    @Inject(MAT_DIALOG_DATA) public vehicle: Vehicle
  ) {}

  get vehicleTypeKey(): string {
    return `garage.vehicle.types.${this.vehicle.type}`;
  }

  get selected(): ProblemCategory[] {
    return this.categories.filter(category => this.selectedCategories.includes(category.key));
  }

  get safetyRisk(): boolean {
    return this.selected.some(category => category.safety);
  }

  get needsDescription(): boolean {
    return this.selectedCategories.includes('other') && !this.description.trim();
  }

  onClose(): void {
    if (!this.saving) this.dialogRef.close(this.submitted);
  }

  toggleCategory(categoryKey: string): void {
    if (this.saving) return;
    const index = this.selectedCategories.indexOf(categoryKey);
    if (index > -1) this.selectedCategories.splice(index, 1);
    else this.selectedCategories.push(categoryKey);
  }

  isCategorySelected(categoryKey: string): boolean {
    return this.selectedCategories.includes(categoryKey);
  }

  canAdvance(): boolean {
    if (this.step === 0) return this.selectedCategories.length > 0;
    if (this.step === 1) return !this.photoLoading && !this.needsDescription && this.description.length <= MAX_DESCRIPTION;
    return false;
  }

  next(): void {
    if (this.canAdvance()) this.goTo((this.step + 1) as Step);
  }

  back(): void {
    if (this.step > 0 && !this.saving) this.goTo((this.step - 1) as Step);
  }

  /** Steps already reached can be revisited from the progress bar or the review summary. */
  goTo(target: number): void {
    const step = target as Step;
    if (step === this.step || this.saving || this.submitted) return;
    if (step > this.step && !this.canReach(step)) return;
    this.transition(step > this.step ? 'forward' : 'back', () => { this.step = step; this.error = ''; });
  }

  canReach(target: number): boolean {
    if (target === 0) return true;
    if (this.selectedCategories.length === 0) return false;
    return target === 1 || (!this.photoLoading && !this.needsDescription);
  }

  pickPhoto(): void {
    this.photoInput?.nativeElement.click();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.readPhoto(input.files?.[0]);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.saving) this.dragging = true;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    if (!this.saving) this.readPhoto(event.dataTransfer?.files?.[0]);
  }

  removePhoto(): void {
    this.photo = undefined;
    this.photoName = '';
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;
    const booking = this.activeBooking.getActiveBooking();
    this.saving = true;
    this.error = '';
    this.dialogRef.disableClose = true;
    this.api.create({
      vehicleId: String(this.vehicle.id),
      bookingId: booking?.vehicleId === String(this.vehicle.id) ? booking.id : undefined,
      categories: this.selectedCategories,
      description: this.description.trim(),
      photo: this.photo
    }).subscribe({
      next: report => {
        if (report.chargeWaived) {
          this.activeBooking.clearActiveBooking();
          this.bookingStore.setActiveBooking(null);
          this.tripStore.endTrip();
          this.tripStore.setCurrentTrip(null);
        }
        this.tripStore.setVehicles(this.tripStore.vehicles().map(vehicle => String(vehicle.id) === String(this.vehicle.id)
          ? { ...vehicle, status: 'maintenance' } : vehicle));
        this.dialogRef.disableClose = false;
        this.transition('forward', () => { this.saving = false; this.submitted = report; });
      },
      error: () => {
        this.error = this.translate.instant('trip.reportProblem.error');
        this.saving = false;
        this.dialogRef.disableClose = false;
      }
    });
  }

  canSubmit(): boolean {
    return this.step === 2 && this.selectedCategories.length > 0 && !this.needsDescription
      && this.description.length <= MAX_DESCRIPTION && !this.saving && !this.photoLoading && !this.submitted;
  }

  private readPhoto(file: File | undefined): void {
    this.error = '';
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES) {
      this.error = this.translate.instant('trip.reportProblem.photoError');
      return;
    }
    this.photoLoading = true;
    const reader = new FileReader();
    reader.onload = () => {
      this.photo = reader.result as string;
      this.photoName = file.name;
      this.photoLoading = false;
      this.cdr.markForCheck();
    };
    reader.onerror = () => {
      this.error = this.translate.instant('trip.reportProblem.photoError');
      this.photoLoading = false;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  /** Swaps the step with a directional View Transition where supported; otherwise updates instantly. */
  private transition(direction: 'forward' | 'back', update: () => void): void {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const apply = () => { update(); this.cdr.detectChanges(); };
    if (!doc.startViewTransition || reduced) {
      apply();
      this.focusHeading();
      return;
    }
    document.documentElement.dataset['rpDirection'] = direction;
    const vt = doc.startViewTransition(apply);
    vt.finished.finally(() => {
      delete document.documentElement.dataset['rpDirection'];
      this.focusHeading();
    });
  }

  private focusHeading(): void {
    queueMicrotask(() => {
      const target = this.stepHeading?.nativeElement
        ?? this.host.nativeElement.querySelector('.rp-success h2') as HTMLElement | null;
      target?.focus({ preventScroll: true });
    });
  }
}
