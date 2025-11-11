import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { UserData } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  private userSubject = new BehaviorSubject<UserData | null>(null);
  user$ = this.userSubject.asObservable();

  constructor() {}

  setUser(userData: UserData | null) {
    if (userData) {
      this.userSubject.next(userData);
    } else {
      this.userSubject.next(null);
    }
  }
}
