import { Component, OnInit } from '@angular/core';
import { Firestore, collection, query, where, getDocs, updateDoc, doc, getDoc } from '@angular/fire/firestore';
import { AuthService, UserData } from '../../services/firebase/auth.service';
import {Router} from "@angular/router";

@Component({
  selector: 'app-add-contacts',
  templateUrl: './add-contacts.page.html',
  styleUrls: ['./add-contacts.page.scss'],
})
export class AddContactsPage implements OnInit {
  searchQuery: string = '';
  searchResults: UserData[] = [];
  currentUserId: string | null = null;

  constructor(private firestore: Firestore,
              private authService: AuthService,
              private router: Router,) {}

  async ngOnInit() {
    const currentUser = await this.authService.getCurrentUserData();
    this.currentUserId = currentUser?.id || null;
  }

  async searchUsers(event: any) {
    const queryValue = event.target.value.trim().toLowerCase();
    if (!queryValue) {
      this.searchResults = [];
      return;
    }

    const usersRef = collection(this.firestore, 'users');
    const q = query(
      usersRef,
      where('id', '>=', queryValue),
      where('id', '<=', queryValue + '\uf8ff')
    );
    const querySnapshot = await getDocs(q);

    this.searchResults = querySnapshot.docs
      .map((doc) => {
        const data = doc.data() as UserData;
        return {
          ...data,
          id: doc.id,
        };
      })
      .filter((user) => user.id !== this.currentUserId);
    console.log(this.searchResults);
  }

  async sendFriendRequest(userId: string) {
    try {
      if (!this.currentUserId) throw new Error('Usuario no autenticado');

      const friendRequestRef = doc(this.firestore, 'users', userId);
      const friendDoc = await getDoc(friendRequestRef);

      if (friendDoc.exists()) {
        const friendData = friendDoc.data() as UserData;
        const receivedRequest = friendData.receivedRequest || [];

        if (!receivedRequest.includes(this.currentUserId)) {
          await updateDoc(friendRequestRef, {
            receivedRequest: [...receivedRequest, this.currentUserId],
          });
          console.log('Solicitud enviada');
        } else {
          console.log('La solicitud ya fue enviada previamente.');
        }
      } else {
        console.error('Usuario no encontrado');
      }
    } catch (error) {
      console.error('Error al enviar la solicitud:', error);
    }
  }

  back() {
    this.router.navigate(['home']);
  }
}
