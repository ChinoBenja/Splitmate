import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import {Aporte, AuthService, UserData} from "../../services/firebase/auth.service";
import {Firestore, doc, updateDoc, getDoc, query, where, collection, getDocs, addDoc} from "@angular/fire/firestore";
import {Group} from "../../interfaces/group.model";

@Component({
  selector: 'app-form',
  templateUrl: './form.page.html',
  styleUrls: ['./form.page.scss'],
})
export class FormPage implements OnInit {
  grupos: { id: string; nombre: string }[] = [];
  grupoSeleccionado: string | null = null;
  cantidadAporte: number | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private firestore: Firestore
  ) { }

  async ngOnInit() {
    await this.loadUserGroups();
  }

  async loadUserGroups() {
    try {
      const userData: UserData | null = await this.authService.getCurrentUserData();
      if (userData && userData.grupos) {
        this.grupos = await Promise.all(
          userData.grupos.map(async (grupoId: string) => {
            const grupoData = await this.authService.getGroupDataById(grupoId);
            return { id: grupoId, nombre: grupoData?.nombre || 'Grupo sin nombre' };
          })
        );
      }
    } catch (error) {
      console.error('Error al cargar los grupos del usuario:', error);
    }
  }

  async loadAportesPorGrupo(grupoId: string) {
    const aportesRef = collection(this.firestore, 'aportes');
    const q = query(aportesRef, where('grupoId', '==', grupoId));
    const aportesSnapshot = await getDocs(q);

    const aportes = aportesSnapshot.docs.map(doc => doc.data() as Aporte);
    console.log('Aportes del grupo:', aportes);
    return aportes;
  }

  async donate() {
    if (!this.grupoSeleccionado || !this.cantidadAporte || this.cantidadAporte <= 0) {
      console.error('Debe seleccionar un grupo y especificar una cantidad válida.');
      return;
    }

    console.log('ID del grupo seleccionado:', this.grupoSeleccionado);

    try {
      const grupoRef = collection(this.firestore, 'groups');
      const q = query(grupoRef, where('id', '==', this.grupoSeleccionado));
      const grupoDocSnapshot = await getDocs(q);

      if (grupoDocSnapshot.empty) {
        console.error('El grupo seleccionado no existe.');
        return;
      }

      const grupoDoc = grupoDocSnapshot.docs[0];
      const grupoData = grupoDoc.data() as Group;
      const meta = grupoData.meta || 0;
      const recaudado = grupoData.recaudado || 0;

      if (recaudado + this.cantidadAporte > meta) {
        console.error('El aporte excede la meta del grupo.');
        return;
      }

      const aportesRef = collection(this.firestore, 'aportes');
      const aporte: Aporte = {
        id: `${this.grupoSeleccionado}-${Date.now()}`,
        grupoId: this.grupoSeleccionado,
        usuarioId: (await this.authService.getCurrentUserData())?.id || 'desconocido',
        cantidad: this.cantidadAporte,
        fecha: new Date(),
      };

      await addDoc(aportesRef, aporte);

      const grupoFirestoreRef = doc(this.firestore, 'groups', grupoDoc.id);
      await updateDoc(grupoFirestoreRef, {
        recaudado: recaudado + this.cantidadAporte,
      });

      console.log(`Aporte registrado correctamente. Total recaudado: ${recaudado + this.cantidadAporte}`);
      this.router.navigate(['home']);
    } catch (error) {
      console.error('Error al realizar el aporte:', error);
    }
  }

  back() {
    this.router.navigate(['home']);
  }

  settingsView() {
    this.router.navigate(['settings']);
  }

  homeView() {
    this.router.navigate(['home']);
  }

  logout() {
    this.router.navigate(['register']);
  }
}
