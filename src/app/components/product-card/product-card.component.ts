import {Component, inject, input} from '@angular/core';
import {CarritoService} from "@services/carrito.service";
import {Producto} from "@models/producto";
import {RouterLink} from "@angular/router";
import {CurrencyPipe} from "@angular/common";
import {getUrlImage} from "@utils/image-util";

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe
  ],
  templateUrl: './product-card.component.html',
  styles: ``
})
export class ProductCardComponent {
  private readonly carrito = inject(CarritoService);
  readonly producto = input.required<Producto>();
  readonly prioridad = input(false);

  agregar() {
    this.carrito.agregarProducto(this.producto());
    this.carrito.abrir();
  }

  protected readonly getUrlImage = getUrlImage;
}
