import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ImageUploaderComponent } from './components/image-uploader/image-uploader.component';
import { ProductSelectorComponent } from './components/product-selector/product-selector.component';
import { MockupDisplayComponent } from './components/mockup-display/mockup-display.component';
import { GeminiService } from './services/gemini.service';
import { Product } from './models/product.model';

type AppState = 'upload' | 'select' | 'generate' | 'display';
type ImageData = { base64: string, mimeType: string, name: string };

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ImageUploaderComponent,
    ProductSelectorComponent,
    MockupDisplayComponent
  ],
})
export class AppComponent {
  private geminiService = inject(GeminiService);

  appState = signal<AppState>('upload');
  loadingMessage = signal<string | null>(null);
  logo = signal<ImageData | null>(null);
  selectedProduct = signal<Product | null>(null);
  logoDescription = signal<string | null>(null);
  generatedMockup = signal<string | null>(null);
  
  readonly geminiError = this.geminiService.error;

  onLogoUploaded(imageData: ImageData) {
    this.logo.set(imageData);
    this.appState.set('select');
  }

  async onProductSelected(product: Product) {
    this.selectedProduct.set(product);
    this.appState.set('generate');
    this.generatedMockup.set(null);
    
    await this.generateMockup(product);
  }

  async generateMockup(product: Product, refinement?: string) {
    const currentLogo = this.logo();
    if (!currentLogo) return;

    if (!this.logoDescription()) {
      this.loadingMessage.set('Analyzing your logo with AI...');
      const description = await this.geminiService.describeImage(currentLogo);
      if (!description) {
        this.loadingMessage.set(null);
        this.appState.set('select');
        return;
      }
      this.logoDescription.set(description);
    }

    this.loadingMessage.set('AI is creating your mockup...');
    const basePrompt = `A high-quality, photorealistic product shot of ${product.promptDescription}. The ${product.name} is on a clean, minimalist, light gray studio background. A logo is placed prominently ${product.placementArea}. The logo is: "${this.logoDescription()}".`;
    const finalPrompt = refinement ? `${basePrompt}. Apply this refinement: "${refinement}"` : basePrompt;
    
    const imageBase64 = await this.geminiService.generateImage(finalPrompt);

    if (imageBase64) {
      this.generatedMockup.set(`data:image/png;base64,${imageBase64}`);
      this.appState.set('display');
    } else {
      this.appState.set('select');
    }
    this.loadingMessage.set(null);
  }

  async onRefine(refinementText: string) {
      const product = this.selectedProduct();
      if (!product || !refinementText) return;

      this.appState.set('generate');
      await this.generateMockup(product, refinementText);
  }

  startOver() {
    this.appState.set('upload');
    this.logo.set(null);
    this.selectedProduct.set(null);
    this.logoDescription.set(null);
    this.generatedMockup.set(null);
    this.loadingMessage.set(null);
    this.geminiService.error.set(null);
  }
}
