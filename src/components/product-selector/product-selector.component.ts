import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-selector.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductSelectorComponent {
  productSelected = output<Product>();

  products: Product[] = [
    { 
      id: 'tshirt', 
      name: 'T-Shirt', 
      imageUrl: 'https://picsum.photos/seed/tshirt/400/400', 
      placementArea: 'on the chest', 
      promptDescription: 'a plain white cotton t-shirt worn by a mannequin'
    },
    { 
      id: 'mug', 
      name: 'Coffee Mug', 
      imageUrl: 'https://picsum.photos/seed/mug/400/400', 
      placementArea: 'on the front', 
      promptDescription: 'a standard white ceramic coffee mug'
    },
    { 
      id: 'cap', 
      name: 'Baseball Cap', 
      imageUrl: 'https://picsum.photos/seed/cap/400/400', 
      placementArea: 'on the front panel', 
      promptDescription: 'a plain black baseball cap'
    },
     { 
      id: 'tote', 
      name: 'Tote Bag', 
      imageUrl: 'https://picsum.photos/seed/tote/400/400', 
      placementArea: 'on the center', 
      promptDescription: 'a simple canvas tote bag'
    },
  ];

  selectProduct(product: Product) {
    this.productSelected.emit(product);
  }
}
