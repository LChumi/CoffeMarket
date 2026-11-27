import {Component, inject, ChangeDetectionStrategy, computed} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from "@angular/router";
import {NgClass, NgOptimizedImage} from "@angular/common";
import {CarritoService} from "@services/carrito.service";

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    NgClass,
    NgOptimizedImage
  ],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [``]
})
export class NavbarComponent {
  private readonly carrito = inject(CarritoService);
  protected readonly cantidadItems = this.carrito.cantidadTotal; // unidades, no líneas
  protected readonly router = inject(Router);
  protected mobileMenu = false;

  openSidebar() { this.carrito.abrir(); }
}
