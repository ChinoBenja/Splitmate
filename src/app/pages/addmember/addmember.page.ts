import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { collection, doc, getDoc, getDocs, Firestore } from "@angular/fire/firestore";
import { UserService } from "../../services/firebase/user-service.service";
import {AuthService, UserData} from "../../services/firebase/auth.service";

interface User {
  id: string;
  nombre: string;
  apellido: string;
  selected: boolean;
}

@Component({
  selector: 'app-addmember',
  templateUrl: './addmember.page.html',
  styleUrls: ['./addmember.page.scss'],
})
export class AddmemberPage implements OnInit {

  users: User[] = [];
  currentUserId: string | null = null;

  constructor(
    private router: Router,
    private firestore: Firestore,
    private userService: UserService,
    private authService: AuthService
  ) { }

  async ngOnInit() {
    const currentUser = await this.authService.getCurrentUserData();
    this.currentUserId = currentUser?.id || null;

    if (this.currentUserId) {
      await this.loadContacts();
    }
  }

  async loadContacts(): Promise<void> {
    try {
      const currentUserRef = doc(this.firestore, `users/${this.currentUserId}`);
      const currentUserDoc = await getDoc(currentUserRef);

      if (!currentUserDoc.exists()) {
        console.error('No se encontró el usuario actual.');
        return;
      }

      const currentUserData = currentUserDoc.data() as { contacts: string[] };

      const contactIds: string[] = currentUserData.contacts || [];

      if (contactIds.length === 0) {
        console.log('No hay contactos disponibles.');
        return;
      }

      const usersRef = collection(this.firestore, 'users');
      const userDocs = await getDocs(usersRef);

      this.users = userDocs.docs
        .filter(doc => contactIds.includes(doc.id))
        .map(doc => {
          const data = doc.data() as UserData;
          return {
            id: doc.id,
            nombre: data.nombre || '',
            apellido: data.apellido || '',
            selected: false,
          };
        });

    } catch (error) {
      console.error('Error al cargar contactos: ', error);
    }
  }

  toggleSelection(user: User) {
    user.selected = !user.selected;
    console.log('Usuario seleccionado:', user);
  }

  addSelectedMembers() {
    const selectedUsers = this.users.filter(user => user.selected);
    const selectedUserIds = selectedUsers.map(user => user.id);

    console.log('Selected User IDs:', selectedUserIds);

    this.userService.setSelectedUserIds(selectedUserIds);
    this.router.navigate(['formgroup']);
  }

  back() {
    this.router.navigate(['formgroup']);
  }
}
