import { Component, inject } from '@angular/core';
import { TripStore } from '../../../application/trip.store';
import { TranslateModule } from '@ngx-translate/core';
import {TripMap} from '../trip-map/trip-map';
import {TripDetails} from '../trip-details/trip-details';

@Component({
  selector: 'app-trip-layout',
  imports: [
    TranslateModule,
    TripMap,
    TripDetails
  ],
  templateUrl: './trip-layout.html',
  styleUrl: './trip-layout.css'
})
export class TripLayout {
  protected store = inject(TripStore);

}
