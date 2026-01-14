import { AsyncPipe, CommonModule, JsonPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { BehaviorSubject, Observable, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

export interface user {
  name: string,
  id: number,
  email: string
}

@Component({
  selector: 'app-dashboard.component',
  imports: [CommonModule, AsyncPipe, ReactiveFormsModule, MatAutocompleteModule, MatInputModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  users$ : Observable<user[]>;
  http = inject(HttpClient);
  page$ = new BehaviorSubject<number>(1);
  userControl = new FormControl('');
  options$ : Observable<any[]>;

  constructor() {
    //this.users$ = this.http.get<user[]>('https://jsonplaceholder.typicode.com/users');
    this.users$ = this.page$.pipe(
       switchMap((p)=>this.http.get<user[]>(`https://jsonplaceholder.typicode.com/users?_page=${p}&_limit=4`))
   );

    this.options$ = this.userControl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((name)=>
      this.http.get<any[]>(`https://jsonplaceholder.typicode.com/users?name_like=${name}`)
    )
   )
  }

  pageChange(page: number) {
    this.page$.next(page+ this.page$.value);
  }

}
