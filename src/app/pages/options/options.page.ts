import { Component, OnInit } from '@angular/core';
import {Router} from "@angular/router";

@Component({
  selector: 'app-options',
  templateUrl: './options.page.html',
  styleUrls: ['./options.page.scss'],
})
export class OptionsPage implements OnInit {

  constructor(private router: Router) { }

  ngOnInit() {
  }

  back() {
    this.router.navigate(['home']);
  }

  contacts() {
    this.router.navigate(['add-contacts']);
  }

  notifications() {
    this.router.navigate(['notifications']);
  }

  aportes() {
    this.router.navigate(['form']);
  }

  groups() {
    this.router.navigate(['grouplist']);
  }

  history() {
    this.router.navigate(['history']);
  }

  profile() {
    this.router.navigate(['editprofile']);
  }

  reports() {
    this.router.navigate(['reports']);
  }

  wallet() {
    this.router.navigate(['wallet']);
  }

}
