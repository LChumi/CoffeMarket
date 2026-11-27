import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {Carrito} from "@models/carrito";
import {getLocalItem} from "@utils/storage-utils";
import {Producto} from "@models/producto";
import {isPlatformBrowser} from "@angular/common";
import {MetaPixelService} from "@services/meta-pixel.service";
import {toObservable} from "@angular/core/rxjs-interop";

const STORAGE_KEY = 'carrito';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly pixel = inject(MetaPixelService);

  private readonly _carrito = signal<Carrito>(this.leer());
  readonly carrito = this._carrito.asReadonly();
  readonly items = computed(() => this._carrito().items);
  readonly total = computed(() => this.items().reduce((s, i) => s + i.pvp * i.cantidad, 0));
  readonly cantidadTotal = computed(() => this.items().reduce((s, i) => s + i.cantidad, 0));

  private readonly _abierto = signal(false);
  readonly abierto = this._abierto.asReadonly();
  abrir()  { this._abierto.set(true); }
  cerrar() { this._abierto.set(false); }

  // Compatibilidad con /cart, /checkout, header
  readonly carrito$ = toObservable(this._carrito);

  private vacio(): Carrito {
    return {
      id: this.isBrowser ? crypto.randomUUID() : 'server-cart',
      usuarioId: 'user-client',
      items: [],
      actualizadoEn: new Date().toISOString(),
    };
  }

  private leer(): Carrito {
    if (!this.isBrowser) return this.vacio();
    const data = getLocalItem(STORAGE_KEY);
    if (!data) return this.vacio();
    try {
      const parsed = JSON.parse(data) as Carrito;
      return Array.isArray(parsed?.items) ? parsed : this.vacio();
    } catch {
      return this.vacio();
    }
  }

  private actualizar(cambio: (c: Carrito) => Carrito): void {
    const nuevo = {...cambio(this._carrito()), actualizadoEn: new Date().toISOString()};
    this._carrito.set(nuevo);
    if (this.isBrowser) localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevo));
  }

  agregarProducto(producto: Producto, cantidad = 1): void {
    this.actualizar(c => {
      const existe = c.items.some(i => i.productoId === producto.sku);
      const items = existe
        ? c.items.map(i => i.productoId === producto.sku ? {...i, cantidad: i.cantidad + cantidad} : i)
        : [...c.items, {productoId: producto.sku, descripcion: producto.descripcion, cantidad, pvp: producto.precio}];
      return {...c, items};
    });
    // Meta recomienda AddToCart en cada adición, no solo la primera
    this.pixel.track('AddToCart', {
      content_ids: [producto.sku], content_name: producto.descripcion,
      content_type: 'product', value: producto.precio * cantidad, currency: 'USD',
    });
  }

  agregarCantidad(id: string): void {
    this.actualizar(c => ({...c, items: c.items.map(i => i.productoId === id ? {...i, cantidad: i.cantidad + 1} : i)}));
  }

  retirarCantidad(id: string): void {
    this.actualizar(c => ({
      ...c,
      items: c.items.map(i => i.productoId === id && i.cantidad > 1 ? {...i, cantidad: i.cantidad - 1} : i),
    }));
  }

  eliminarProducto(id: string): void {
    this.actualizar(c => ({...c, items: c.items.filter(i => i.productoId !== id)}));
  }

  limpiarCarrito(): void {
    this.actualizar(c => ({...c, items: []}));
  }

  obtenerCarrito(): Carrito { return this._carrito(); }
}
