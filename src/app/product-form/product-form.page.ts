import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.page.html',
  styleUrls: ['./product-form.page.scss'],
  standalone: false
})
export class ProductFormPage implements OnInit {
  name: string = '';
  category: string = '';
  buyPrice: any = 0;
  sellPrice: any = 0;
  stock: any = 0;
  image: string = '';

  imageType: string = 'URL';
  base64: any = '';

  isEditMode = false;
  productId: any = 0;
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.productId = params['id'];
        this.loadProduct();
      }
    });
  }

  ionViewWillEnter(): void {
    this.imageType = 'URL';
    this.base64 = '';

    if (!this.isEditMode) {
      this.name = '';
      this.category = '';
      this.buyPrice = 0;
      this.sellPrice = 0;
      this.stock = 0;
      this.image = '';
    }
    this.changeDetector.markForCheck();
  }

  loadProduct(): void {
    this.isLoading = true;

    this.productService.productDetail(this.productId).subscribe((data) => {
      this.name = data.name;
      this.category = data.category;
      this.buyPrice = data.buyPrice;
      this.sellPrice = data.sellPrice;
      this.stock = data.stock;
      this.image = data.image ?? '';
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, (error) => {
      this.isLoading = false;
      this.changeDetector.markForCheck();
      alert('Gagal memuat data produk. Periksa koneksi internet.');
    });
  }

  save(): void {
    if (this.name == '' || this.category == '') {
      alert('Nama produk dan kategori wajib diisi.');
      return;
    }

    if (this.buyPrice == null || this.sellPrice == null || this.buyPrice <= 0 || this.sellPrice <= 0) {
      alert('Harga beli dan harga jual harus lebih dari 0.');
      return;
    }

    if (this.stock == null || this.stock < 0) {
      alert('Stok wajib diisi dan tidak boleh negatif.');
      return;
    }

    if (this.imageType == 'Camera') {
      if (this.base64 == '') {
        alert('Ambil foto produk terlebih dahulu.');
        return;
      }
      this.uploadPhoto();
    } else {
      this.saveProduct(this.image);
    }
  }

  captureImage() {
    Camera.getPhoto({
      quality: 50,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera,
    }).then((image) => {
      this.base64 = 'data:image/png;base64,' + image.base64String;
      this.changeDetector.markForCheck();
    }).catch((error) => {
      alert('Kamera tidak dapat digunakan. Pastikan izin kamera sudah diberikan, atau gunakan pilihan URL.');
    });
  }

  uploadPhoto(): void {
    const imageUrl = this.productService.apiUrl + '/images/' + this.name + '.png';
    this.isLoading = true;

    this.productService.uploadImage(this.name, this.base64).subscribe((response: any) => {
      if (response.result === 'success') {
        this.saveProduct(imageUrl);
      } else {
        this.isLoading = false;
        this.changeDetector.markForCheck();
        alert(response.error);
      }
    }, (error) => {
      this.saveFailed();
    });
  }

  saveProduct(imageUrl: string): void {
    this.isLoading = true;

    if (this.isEditMode) {
      this.productService.updateProduct(
        this.productId, this.name, this.category, this.buyPrice, this.sellPrice, this.stock, imageUrl
      ).subscribe((response: any) => {
        this.afterSave(response);
      }, (error) => {
        this.saveFailed();
      });
    } else {
      this.productService.addProduct(
        this.name, this.category, this.buyPrice, this.sellPrice, this.stock, imageUrl
      ).subscribe((response: any) => {
        this.afterSave(response);
      }, (error) => {
        this.saveFailed();
      });
    }
  }

  afterSave(response: any): void {
    this.isLoading = false;
    this.changeDetector.markForCheck();

    if (response.result === 'success') {
      alert('Produk berhasil disimpan.');
      this.router.navigate(['/tabs/tab2']);
    } else {
      alert(response.message);
    }
  }

  saveFailed(): void {
    this.isLoading = false;
    this.changeDetector.markForCheck();
    alert('Gagal menyimpan produk. Periksa koneksi internet.');
  }
}