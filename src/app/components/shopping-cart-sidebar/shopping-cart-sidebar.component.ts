import {Component, inject, model, ChangeDetectionStrategy, effect, DOCUMENT} from '@angular/core';
import {CurrencyPipe} from "@angular/common";
import {toSignal} from "@angular/core/rxjs-interop";
import {map} from "rxjs";
import {ItemCarrito} from "@models/dto/item-carrito";
import {CarritoService} from "@services/carrito.service";
import {Router, RouterLink} from "@angular/router";
import {getUrlImage} from "@utils/image-util";

@Component({
  selector: 'app-shopping-cart-sidebar',
  imports: [
    CurrencyPipe,
    RouterLink,
  ],
  templateUrl: './shopping-cart-sidebar.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: ``
})
export class ShoppingCartSidebarComponent {
  private readonly carrito = inject(CarritoService);
  protected readonly abierto = this.carrito.abierto;
  protected readonly items = this.carrito.items;
  protected readonly total = this.carrito.total;
  protected readonly getUrlImage = getUrlImage;

  constructor() {
    const doc = inject(DOCUMENT);
    effect(() => { doc.body.style.overflow = this.abierto() ? 'hidden' : ''; });
  }

  cerrar() { this.carrito.cerrar(); }
  eliminar(id: string) { this.carrito.eliminarProducto(id); }
  sumar(id: string) { this.carrito.agregarCantidad(id); }
  restar(id: string) { this.carrito.retirarCantidad(id); }
}
