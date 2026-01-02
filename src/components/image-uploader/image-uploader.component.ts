import { ChangeDetectionStrategy, Component, output } from '@angular/core';

@Component({
  selector: 'app-image-uploader',
  standalone: true,
  templateUrl: './image-uploader.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUploaderComponent {
  imageUploaded = output<{ base64: string, mimeType: string, name: string }>();

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
            const base64String = result.split(',')[1];
            this.imageUploaded.emit({ base64: base64String, mimeType: file.type, name: file.name });
        }
      };
      reader.readAsDataURL(file);
    }
  }
}
