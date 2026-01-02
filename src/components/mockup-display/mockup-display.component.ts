import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mockup-display',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mockup-display.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MockupDisplayComponent {
  mockupImage = input.required<string>();
  productName = input.required<string>();

  refine = output<string>();
  startOver = output<void>();

  refinementText = signal('');

  submitRefinement() {
    if (this.refinementText().trim()) {
      this.refine.emit(this.refinementText().trim());
      this.refinementText.set('');
    }
  }

  triggerStartOver() {
    this.startOver.emit();
  }
}
