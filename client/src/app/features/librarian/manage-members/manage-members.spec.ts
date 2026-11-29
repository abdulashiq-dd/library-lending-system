import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { ManageMembers } from './manage-members';

describe('ManageMembers', () => {

  let component: ManageMembers;

  let fixture: ComponentFixture<ManageMembers>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [ManageMembers],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManageMembers);

    component = fixture.componentInstance;

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});