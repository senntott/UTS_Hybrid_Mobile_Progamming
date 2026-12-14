import { ChangeDetectorRef, Component } from '@angular/core';
import * as L from 'leaflet';
import { Branch } from '../models/branch';
import { BranchService } from '../services/branch';

@Component({
  selector: 'app-branches',
  templateUrl: './branches.page.html',
  styleUrls: ['./branches.page.scss'],
  standalone: false
})
export class BranchesPage {
  branches: Branch[] = [];
  isLoading = false;
  errorMessage = '';
  map: any;

  constructor(private branchService: BranchService, private cdr: ChangeDetectorRef) {}

  ionViewDidEnter() {
    if (!this.map) {
      this.initializeMap();
      this.loadBranches();
    }
  }

  initializeMap() {
    this.map = L.map('map').setView([-7.3209, 112.7681], 13);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);
  }

  loadBranches() {
    this.isLoading = true;
    this.errorMessage = '';

    this.branchService.branchList().subscribe((data) => {
      this.branches = data;
      this.showMarkers();
      this.isLoading = false;
      this.cdr.markForCheck();
    }, (error) => {
      this.errorMessage = 'Gagal memuat lokasi cabang. Periksa koneksi internet.';
      this.isLoading = false;
      this.cdr.markForCheck();
    });
  }

  showMarkers() {
    const markerIcon = L.icon({
      iconUrl: 'https://toppng.com/uploads/preview/in-location-map-icon-navigation-symbol-ma-google-maps-marker-blue-11562916561qaf3tyejum.png',
      iconSize: [50, 50],
      iconAnchor: [25, 50],
      popupAnchor: [0, -50],
    });

    for (let i = 0; i < this.branches.length; i++) {
      const branch = this.branches[i];
      const marker = L.marker([branch.lat, branch.lon], { icon: markerIcon });
      marker.bindPopup(
        '<b>' + branch.name + '</b><br>' +
        branch.address + '<br>' +
        'Jam operasional: ' + branch.openHours
      );
      marker.addTo(this.map);
    }
  }

  lihatCabang(branch: Branch) {
    this.map.flyTo([branch.lat, branch.lon], 16);
  }
}