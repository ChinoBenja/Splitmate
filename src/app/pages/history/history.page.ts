import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Firestore, collection, query, where, getDocs } from "@angular/fire/firestore";
import {Aporte, AuthService} from "../../services/firebase/auth.service";
import { Group } from "../../interfaces/group.model";

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
})
export class HistoryPage implements OnInit {
  historial: { grupoNombre: string; fecha: Date; cantidad: number }[] = [];

  constructor(
    private router: Router,
    private firestore: Firestore,
    private authService: AuthService
  ) {}

  async ngOnInit() {
    await this.loadHistorial();
  }

  async loadHistorial() {
    try {
      const currentUser = await this.authService.getCurrentUserData();
      if (!currentUser) {
        console.error('Usuario no autenticado.');
        return;
      }

      const aportesRef = collection(this.firestore, 'aportes');
      const q = query(aportesRef, where('usuarioId', '==', currentUser.id));
      const aportesSnapshot = await getDocs(q);

      this.historial = await Promise.all(
        aportesSnapshot.docs.map(async (doc) => {
          const aporte = doc.data() as Aporte;
          const grupoRef = collection(this.firestore, 'groups');
          const grupoQuery = query(grupoRef, where('id', '==', aporte.grupoId));
          const grupoSnapshot = await getDocs(grupoQuery);

          let grupoNombre = 'Grupo desconocido';
          if (!grupoSnapshot.empty) {
            const grupoData = grupoSnapshot.docs[0].data() as Group;
            grupoNombre = grupoData.nombre;
          }

          let fecha: Date;
          if (aporte.fecha instanceof Date) {
            fecha = aporte.fecha;
          } else if (
            aporte.fecha &&
            typeof aporte.fecha === 'object' &&
            'seconds' in aporte.fecha &&
            'nanoseconds' in aporte.fecha
          ) {
            const timestamp = aporte.fecha as { seconds: number; nanoseconds: number };
            fecha = new Date(timestamp.seconds * 1000);
          } else {
            fecha = new Date();
          }

          return {
            grupoNombre,
            fecha: fecha,
            cantidad: aporte.cantidad,
          };
        })
      );

      console.log('Historial cargado:', this.historial);
    } catch (error) {
      console.error('Error al cargar el historial:', error);
    }
  }

  back() {
    this.router.navigate(['home']);
  }
}
