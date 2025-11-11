import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GroupinfoPage } from './groupinfo.page';

describe('GroupinfoPage', () => {
  let component: GroupinfoPage;
  let fixture: ComponentFixture<GroupinfoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupinfoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
