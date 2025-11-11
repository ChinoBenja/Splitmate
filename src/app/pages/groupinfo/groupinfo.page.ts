import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService, UserData} from "../../services/firebase/auth.service";
import {Group} from "../../interfaces/group.model";

@Component({
  selector: 'app-groupinfo',
  templateUrl: './groupinfo.page.html',
  styleUrls: ['./groupinfo.page.scss'],
})
export class GroupinfoPage implements OnInit {

  grupoId: string | null = null;
  grupoName: string = 'Grupo'
  grupoDesc: string = 'Sin descripcion'
  grupoMeta: number | null = null;
  grupoRecaudado: number | null = null;
  grupoAdmin: string | null = null;
  miembros: string[] = [];

  constructor(private route: ActivatedRoute,
              private authService: AuthService,
              private router: Router,) { }

  ngOnInit() {
    this.grupoId = this.route.snapshot.paramMap.get('id');
    if (!this.grupoId) {
      console.error('No se especificó el ID del grupo.');
      return;
    }
    this.loadGroupInfo()
  }

  async loadGroupInfo() {
    const grupo = await this.authService.getGroupDataById(this.grupoId!);
    const miembrosIds = await this.authService.getGroupMembersById(this.grupoId!);
    if (grupo) {
      this.grupoName = grupo.nombre;
      this.grupoDesc = grupo.descripcion;
      this.grupoMeta = grupo.meta;
      this.grupoAdmin = grupo.admin;
      this.grupoRecaudado = grupo.recaudado;
      this.miembros = miembrosIds;
      console.log(this.miembros);
    } else {
      console.error('Error al cargar el nombre del grupo.');
    }
  }

  back() {
    this.router.navigate(['grouplist']);
  }

}
