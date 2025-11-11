import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import * as XLSX from 'xlsx';
import {Aporte, AuthService, UserData} from '../../services/firebase/auth.service';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
})
export class ReportsPage implements OnInit {
  grupos: { id: string; nombre: string }[] = [];

  constructor(
    private router: Router,
    private firestore: Firestore,
    private authService: AuthService
  ) {}

  async ngOnInit() {
    await this.loadUserGroups();
  }

  async loadUserGroups() {
    try {
      const userData: UserData | null = await this.authService.getCurrentUserData();
      if (!userData || !userData.grupos) {
        console.error('El usuario no pertenece a ningún grupo.');
        return;
      }

      const gruposRef = collection(this.firestore, 'groups');
      const gruposSnapshot = await Promise.all(
        userData.grupos.map(async (grupoId) => {
          const q = query(gruposRef, where('id', '==', grupoId));
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            const grupoData = snapshot.docs[0].data() as { nombre: string };
            return { id: grupoId, nombre: grupoData.nombre || 'Grupo sin nombre' };
          }
          return null;
        })
      );

      this.grupos = gruposSnapshot.filter((g) => g !== null) as { id: string; nombre: string }[];
    } catch (error) {
      console.error('Error al cargar los grupos:', error);
    }
  }

  async generateGroupReport(groupId: string) {
    try {
      const aportesRef = collection(this.firestore, 'aportes');
      const aportesQuery = query(aportesRef, where('grupoId', '==', groupId));
      const snapshot = await getDocs(aportesQuery);

      if (snapshot.empty) {
        console.warn(`No se encontraron aportes para el grupo con ID: ${groupId}`);
        return;
      }

      const reportData = snapshot.docs.map((doc) => {
        const data = doc.data() as Aporte;

        let fecha: Date;
        if (data.fecha instanceof Date) {
          fecha = data.fecha;
        } else if (
          data.fecha &&
          typeof data.fecha === 'object' &&
          'seconds' in data.fecha &&
          'nanoseconds' in data.fecha
        ) {
          const timestamp = data.fecha as { seconds: number; nanoseconds: number };
          fecha = new Date(timestamp.seconds * 1000);
        } else {
          fecha = new Date();
        }

        return {
          Grupo: groupId,
          Fecha: fecha.toLocaleString(),
          Cantidad: data.cantidad,
          Usuario: data.usuarioId,
        };
      });

      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Aportes');
      XLSX.writeFile(wb, `Reporte_${groupId}.xlsx`);

      console.log('Reporte generado para el grupo:', groupId);
    } catch (error) {
      console.error('Error al generar el reporte del grupo:', error);
    }
  }

  async generateGeneralReport() {
    try {
      const aportesRef = collection(this.firestore, 'aportes');
      const snapshot = await getDocs(aportesRef);

      const reportData = snapshot.docs.map((doc) => {
        const data = doc.data() as Aporte;

        let fecha: Date;
        if (data.fecha instanceof Date) {
          fecha = data.fecha;
        } else if (
          data.fecha &&
          typeof data.fecha === 'object' &&
          'seconds' in data.fecha &&
          'nanoseconds' in data.fecha
        ) {
          const timestamp = data.fecha as { seconds: number; nanoseconds: number };
          fecha = new Date(timestamp.seconds * 1000);
        } else {
          fecha = new Date();
        }

        return {
          Grupo: data.grupoId,
          Fecha: fecha.toLocaleString(),
          Cantidad: data.cantidad,
          Usuario: data.usuarioId,
        };
      });

      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Aportes');
      XLSX.writeFile(wb, `Reporte_General.xlsx`);

      console.log('Reporte general generado');
    } catch (error) {
      console.error('Error al generar el reporte general:', error);
    }
  }

  back() {
    this.router.navigate(['home']);
  }
}
