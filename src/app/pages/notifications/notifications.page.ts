/*import { Component, OnInit } from '@angular/core';
import { NotificationService, Notification } from "../../services/notifications.service";
import { AuthService, UserData } from "../../services/firebase/auth.service";
import { collection, Firestore, getDocs, query, where } from "@angular/fire/firestore";

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
})
export class NotificationsPage implements OnInit {
  notifications: Notification[] = [];
  currentUserId: string | null = null;

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService,
    private firestore: Firestore
  ) {}

  async ngOnInit() {
    const currentUser = await this.authService.getCurrentUserData();
    this.currentUserId = currentUser?.id || null;
    if (this.currentUserId) {
      await this.loadUserNotifications();
    }
  }

  async loadUserNotifications() {
    try {
      if (!this.currentUserId) {
        console.error('No se pudo obtener el ID del usuario actual.');
        return;
      }

      const notRef = collection(this.firestore, 'notifications');
      const userNotificationsQuery = query(notRef, where('userId', '==', this.currentUserId));
      const querySnapshot = await getDocs(userNotificationsQuery);

      this.notifications = querySnapshot.docs.map(doc => {
        const data = doc.data() as Notification;
        return {
          id: doc.id,
          userId: data.userId,
          name: data.name,
          message: data.message,
          type: data.type,
          timestamp: data.timestamp,
          read: data.read,
        };
      });
    } catch (error) {
      console.error('Error al cargar las notificaciones del usuario:', error);
    }
  }

  addNotification() { // Para testear que funcione el mostrar notificaciones
    this.notificationService.createNotification({
      name: 'parguela',
      message: 'message',
      type: 'info',
    });
  }
}*/

import { Component, OnInit } from '@angular/core';
import {
  Firestore,
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  DocumentData,
  updateDoc
} from '@angular/fire/firestore';
import { AuthService, UserData } from '../../services/firebase/auth.service';
import {Router} from "@angular/router";

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
})
export class NotificationsPage implements OnInit {
  receivedRequest: UserData[] = [];
  currentUserId: string | null = null;

  constructor(private firestore: Firestore,
              private authService: AuthService,
              private router: Router,) {}

  async ngOnInit() {
    const currentUser = await this.authService.getCurrentUserData();
    this.currentUserId = currentUser?.id || null;

    if (this.currentUserId) {
      await this.loadFriendRequests();
    }
  }

  async loadFriendRequests(): Promise<void> {
    try {
      if (!this.currentUserId) {
        console.error('No hay usuario logueado.');
        return;
      }

      const currentUserRef = doc(this.firestore, `users/${this.currentUserId}`);
      const currentUserDoc = await getDoc(currentUserRef);

      if (currentUserDoc.exists()) {
        const currentUserData = currentUserDoc.data() as UserData;

        const solicitudesIds: string[] = currentUserData.receivedRequest || [];

        if (solicitudesIds.length > 0) {
          const usersCollectionRef = collection(this.firestore, 'users');
          const usersQuery = query(usersCollectionRef, where('id', 'in', solicitudesIds));
          const querySnapshot = await getDocs(usersQuery);

          this.receivedRequest = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as UserData[];
        } else {
          console.log('No hay solicitudes pendientes.');
        }
      } else {
        console.error('No se encontró el documento del usuario.');
      }
    } catch (error) {
      console.error('Error al cargar solicitudes de amistad:', error);
    }
  }

  async acceptRequest(requesterId: string): Promise<void> {
    try {
      if (!this.currentUserId) return;

      const currentUserRef = doc(this.firestore, `users/${this.currentUserId}`);
      const requesterRef = doc(this.firestore, `users/${requesterId}`);

      const currentUserDoc = await getDoc(currentUserRef);
      const requesterDoc = await getDoc(requesterRef);

      const currentUserData = currentUserDoc.data() as UserData;
      const requesterData = requesterDoc.data() as UserData;

      if (!currentUserData || !requesterData) {
        console.error('No se encontraron datos para los usuarios.');
        return;
      }

      await updateDoc(currentUserRef, {
        contacts: (currentUserData.contacts || []).concat(requesterId),
        receivedRequest: (currentUserData.receivedRequest || []).filter(
          id => id !== requesterId
        ),
      });

      await updateDoc(requesterRef, {
        contacts: (requesterData.contacts || []).concat(this.currentUserId),
        sentRequest: (requesterData.sentRequest || []).filter(
          id => id !== this.currentUserId
        ),
      });

      console.log('Solicitud aceptada');
      await this.loadFriendRequests();
    } catch (error) {
      console.error('Error al aceptar solicitud:', error);
    }
  }

  back() {
    this.router.navigate(['home']);
  }
}
