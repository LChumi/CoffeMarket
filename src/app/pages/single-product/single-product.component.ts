import {ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, untracked} from '@angular/core';
import {CurrencyPipe} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {catchError, map, of, switchMap} from 'rxjs';
import {environment} from '@environments/environment';
import {MetaService} from '@services/seo/meta.service';
import {SchemaService} from '@services/seo/schema.service';
import {CarritoService} from '@services/carrito.service';
import {ProductoService} from '@services/producto.service';
import {MetaPixelService} from '@services/meta-pixel.service';
import {Producto} from '@models/producto';
import {getUrlImage} from '@utils/image-util';
import {ProductCardComponent} from '@components/product-card/product-card.component';

@Component({
  selector: 'app-single-product',
  imports: [RouterLink, CurrencyPipe, ProductCardComponent],
  templateUrl: './single-product.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {'(document:keydown.escape)': 'zoomImage.set(false)'},
})
export default class SingleProductComponent {
  private readonly productoService = inject(ProductoService);
  private readonly router = inject(Router);
  private readonly seo = inject(MetaService);
  private readonly schema = inject(SchemaService);
  private readonly carrito = inject(CarritoService);
  private readonly pixel = inject(MetaPixelService);
  private readonly domain = environment.domain;

  // Viene del resolver (route.data['producto'])
  readonly producto = input<Producto | null>(null);

  // Se cierra solo cuando cambia el producto
  readonly zoomImage = linkedSignal(() => { this.producto(); return false; });

  // Relacionados: se recalculan al cambiar de producto; switchMap cancela la petición anterior
  readonly relacionados = toSignal(
    toObservable(this.producto).pipe(
      switchMap(p => p
        ? this.productoService.getAllByCategory(p.categoriaId).pipe(
          map(lista => lista.filter(x => x.id !== p.id).slice(0, 4)),
          catchError(() => of([] as Producto[])),
        )
        : of([] as Producto[])),
    ),
    {initialValue: [] as Producto[]},
  );

  protected readonly getUrlImage = getUrlImage;

  constructor() {
    // SEO + schema + pixel cada vez que cambia el producto
    effect(() => {
      const p = this.producto();
      untracked(() => {
        const url = `${this.domain}${this.router.url}`;

        if (!p) {
          this.updateSeo(url, 'Accesorio para Cafe | Bunna',
            'Nuestros productos cuentan con la mejor calidad y buen precio');
          return;
        }

        this.updateSeo(
          url,
          `${p.descripcion} | Accesorio para Cafe | Bunna`,
          `${p.descripcion} en Bunna Shop: calidad premium, ideal para baristas caseros y amantes del cafe.`,
        );
        this.schema.injectSchema(this.schema.generateProductSchema(p, url), 'Product');
        this.pixel.track('ViewContent', {
          content_ids: [p.sku],
          content_name: p.descripcion,
          content_type: 'product',
          value: p.precio,
          currency: 'USD',
        });
      });
    });
  }

  agregar(p: Producto) {
    this.carrito.agregarProducto(p);
    this.carrito.abrir();
  }

  private updateSeo(url: string, title: string, description: string) {
    this.seo.updateMetaTags({
      title, description, canonicalUrl: url,
      og: {title, description, url, image: `${this.domain}/images/logos/bunnaCirc.webp`},
    });
  }
}
