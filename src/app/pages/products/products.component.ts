import {
  Component,
  inject,
  OnInit,
  ChangeDetectionStrategy,
  signal,
  computed,
  DestroyRef,
  input,
  linkedSignal
} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {environment} from "@environments/environment";
import {MetaService} from "@services/seo/meta.service";
import {FormsModule} from "@angular/forms";
import {CarritoService} from "@services/carrito.service";
import {ShoppingCartSidebarComponent} from "@components/shopping-cart-sidebar/shopping-cart-sidebar.component";
import {SchemaService} from "@services/seo/schema.service";
import {Producto} from "@models/producto";
import {getUrlImage} from "@utils/image-util";
import {CurrencyPipe} from "@angular/common";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {ProductCardComponent} from "@components/product-card/product-card.component";

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    ProductCardComponent
  ],
  templateUrl: './products.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export default class ProductsComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly seoService = inject(MetaService);
  private readonly schemaService = inject(SchemaService);
  private readonly domain = environment.domain;

  readonly productos = input<Producto[]>([]);
  readonly categoryId = input<string>();
  readonly q = input<string>();

  searchTerm = linkedSignal(() => this.q()?.trim().toLowerCase() ?? '');
  readonly soloDisponibles = signal(false);

  readonly titulo = computed(() => this.categoryId()
    ? 'Explora nuestros productos de café: variedad, estilo y funcionalidad'
    : 'Productos para amantes del café: encuentra todo lo que necesitas');

  productosFiltrados = computed(() => {
    const filtro = this.searchTerm().trim().toLowerCase();
    const soloStock = this.soloDisponibles();

    return this.productos()
      .filter(p => !soloStock || p.disponible)
      .filter(p =>
        !filtro ||
        p.item?.toLowerCase().includes(filtro) ||
        p.descripcion?.toLowerCase().includes(filtro)
      )
      .sort((a, b) => Number(b.disponible) - Number(a.disponible));
  });

  protected readonly categorias = [
    {id: 5, nombre: 'Accesorios de filtrado', imagen: '/images/categories/Accesorios de filtrado.webp'},
    {id: 1, nombre: 'Jarras y cremeras', imagen: '/images/categories/Jarras y cremeras.webp'},
  ] as const; // ← verifica que cada id corresponda a su nombre


  ngOnInit(): void {
    const currentUrl = `${this.domain}${this.router.url}`;
    const title = 'Catalogo de Accesorios para Cafe | Bunna Shop';
    const description = 'Explora nuestro catálogo: cafeteras V60, molinos manuales, filtros, balanzas y todo lo que necesitas para preparar cafe en casa.';

    this.seoService.updateMetaTags({
      title,
      description,
      canonicalUrl: currentUrl,
      og: {
        title,
        description,
        url: currentUrl,
        image: `${this.domain}/images/logos/bunnaCirc.webp`
      }
    });

    const schema = this.schemaService.generateContentPageSchema(
      currentUrl,
      'Catalogo Bunna Shop',
      description
    );
    this.schemaService.injectSchema(schema, 'CollectionPage');
  }

  limpiarBusqueda() {
    this.searchTerm.set('');
  }

  limpiarFiltros() {
    this.searchTerm.set('');
    this.soloDisponibles.set(false);
  }

  goToCafeteras() {
    this.irACategoria(1);
  }

  goToAccesorios() {
    this.irACategoria(5);
  }

  private irACategoria(id: number) {
    this.router.navigate(['/products', id]).then(() => this.scrollArriba());
  }

  private scrollArriba() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected readonly getUrlImage = getUrlImage;
}
