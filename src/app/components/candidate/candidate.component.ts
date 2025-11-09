import { Candidate, Status } from './../../interfaces/candidate.interface';
import { Component, effect, Input, Renderer2 } from '@angular/core';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
// import { CandidatesService } from '../../services/candidates.service';
import { signal, computed } from '@angular/core';
import { CommonModule, JsonPipe } from "@angular/common";
import { from } from 'rxjs';
import { IndexedDBService } from '../../services/indexed-db.service';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-candidate',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule, ReactiveFormsModule, MatCardModule, MatButtonModule, JsonPipe],
  templateUrl: './candidate.component.html',
  styleUrl: './candidate.component.scss'
})

export class CandidateComponent {
  static ciForm: any;

  constructor(
    // private candidateService: CandidatesService,
    public dbService: IndexedDBService,
    private sanitizer: DomSanitizer,
    private renderer: Renderer2,
  ) {
    effect(() => {
      // console.log('Todos changed:', this.dbService.todos());
      console.log('Count:', this.dbService.candidatesCount());
    });
  }

  @Input() candidate!: Candidate;
  update = Status.new; // default

  ciForm: FormGroup = new FormGroup({
    // fullName: new FormControl(this.update == 'update' ? { value: 'Ori Bello', disabled: true } : "", Validators.required),
    // email: new FormControl(this.update == 'update' ? { value: 'X@XXX.com', disabled: true } : "", [Validators.required, Validators.email]),
    fullName: new FormControl("", Validators.required),
    email: new FormControl("", [Validators.required, Validators.email]),
    phoneNumber: new FormControl('', []),
    age: new FormControl('', [Validators.required, Validators.max(120), Validators.min(1)]),
    address: new FormControl('', []),
    hobbies: new FormControl('', []),
    whyPerfectCandidate: new FormControl('', []),
    image: new FormControl('', []),
  });

  async loadImageFromDB(image: Blob) {
    // await this.dbService.getAllData().then((data) => {
    if (image instanceof Blob) {
      this.imageData.set(image);
    } else if (image as any instanceof ArrayBuffer) {
      // Convert ArrayBuffer to Blob
      const blob = new Blob([image], { type: 'image/jpeg' });
      this.imageData.set(blob);
    } else if (typeof image === 'string') {
      // It's base64, use directly
      const imgElement = document.getElementById('prevImg');
      if (imgElement) {
        this.renderer.setAttribute(imgElement, 'src', image);
      }
    }

  }
  // updateForm(data: Candidate){
  async updateForm() {
    //     const request = indexedDB.open('CandidatesDB');
    // request.onsuccess = (event) => {debugger
    //   const db = (event as any)?.target.result;
    //   const transaction = db.transaction(['candidates'], 'readonly');
    //   const store = transaction.objectStore('candidates');
    //   console.log('Available indexes:', Array.from(store.indexNames));
    // };

    // await this.dbService.getCandidateByEmail('y@yyy.com').then((data) => {
    await this.dbService.getCandidateByEmail(this.candidate.email).then((data) => {
      // debugger

      this.ciForm.setValue(
        {
          fullName: data?.fullName ? data.fullName : '',
          age: data?.age ? data.age : null,
          email: data?.email ? data?.email : null,
          phoneNumber: data?.phoneNumber ? data.phoneNumber : '',
          address: data?.address ? data.address : null,
          hobbies: data?.hobbies ? data.hobbies : null,
          whyPerfectCandidate: data?.whyPerfectCandidate ? data.whyPerfectCandidate : '',
          image: null
        }
      );
      // debugger
      if (data && data.image) {
        this.loadImageFromDB(data.image);
      }

    });


    // const cInfo = {
    //   fullName: "aaaa bbb",
    //   email: "aaa@bbb.com",
    //   phoneNumber: "123456789",
    //   age: 15,
    //   address: "",
    //   hobbies: [''],
    //   reason: "",
    // };


  }

  async onFormSubmit(): Promise<void> {
    // Filter:
    // await this.dbService.getAllData().then((data)=> {
    //   let m = data.filter(x => x.fullName == 'ono');
    //   console.log(m);
    // });
    // return
    if (this.ciForm.valid) {
      console.log('Form Submitted!', this.ciForm.value);
      this.addSubmission();
    } else {
      console.log('Form is invalid.');
      //     // Optional: Mark all fields as touched to display validation errors
      //     this.userForm.markAllAsTouched();
    }
  }

  selectedFile: File | null = null;
  errorMessage: string | null = null;
  message: string = '';
  preview: any = '';

  // candidateInfo = signal<Omit<Candidate, 'image'>>({
  //   fullName: 'Gibor',
  //   email: 'G@ggg.com',
  //   // ... other fields
  // });


  // candidateInfo = signal<Candidate>({
  //   fullName: "",
  //   email: "",
  //   phoneNumber: "",
  //   age: 0,
  //   address: "",
  //   hobbies: [''],
  //   reason: "",
  //   image: null,
  //   createdAt: 0,
  //   expiresAt: 0
  // });

  imageData = signal<Blob | null>(null);

  // Create a computed signal that converts Blob to safe URL
  imageUrl = computed(() => {
    const blob = this.imageData();
    if (blob) {
      // console.log('blob type:', typeof blob);
      // console.log('blob instanceof Blob:', blob instanceof Blob);
      // console.log('blob value:', blob); debugger
      // const url = URL.createObjectURL(blob);
      if (typeof blob === 'string') {
        // const url = blob.startsWith('data:') ? blob : `data:image/jpeg;base64,${blob}`;
        const url = blob;
        return this.sanitizer.bypassSecurityTrustUrl(url);
      }

    }
    return null;
  });

  async ngOnInit() {
    // Wait for DB to initialize
    if (!this.dbService.dbInitialized()) {
      await this.dbService.initDB();
    }

    if (this.candidate) {
      this.fillUpForm(this.candidate)
    } else {
      
    }
  }

  async fillUpForm(c: Candidate) {
    this.updateForm();
    this.ciForm.setValue(
      {
        fullName: c?.fullName ? c.fullName : '',
        age: c?.age ? c.age : null,
        email: c?.email ? c?.email : null,
        phoneNumber: c?.phoneNumber ? c.phoneNumber : '',
        address: c?.address ? c.address : null,
        hobbies: c?.hobbies ? c.hobbies : null,
        whyPerfectCandidate: c?.whyPerfectCandidate ? c.whyPerfectCandidate : '',
        image: null
      }
    );
    // debugger
    if (c && c.image) {
      this.loadImageFromDB(c.image);
    }
  }

  async updateCandidate() {
    const submission = this.createSubmission();
    let UpdatedData = Object.fromEntries(
      Object.entries(submission).filter(([key]) => key !== 'email') // email is unique
    );

    const imgElement = document.getElementById('prevImg') as HTMLImageElement;
    const src = imgElement?.src;
    UpdatedData['image'] = src;

    try {
      await this.dbService.updateCandidateByEmail(submission.email, UpdatedData);
      console.log('Candidate updated!');
    } catch (error) {
      console.error('Failed to update candidate:', error);
    }
  }

  async addSubmission() {
    const submission = this.createSubmission();

    // this.ciForm.reset();
    // this.ciForm.pristine;

    // try {
    //   await this.dbService.updateData(submission);
    //   console.log('Candidate added!');
    // } catch (error) {
    //   console.error('Failed to add candidate:', error);
    // }
    // return

    try {
      await this.dbService.addData(submission);
      console.log('Candidate added!');
    } catch (error) {
      console.error('Failed to add candidate:', error);
    }
  }

  createSubmission() {
    const nowInMilliseconds = new Date().getTime();
    const _3Days = (3 * 24 * 60 * 60 * 1000);

    let ExpTimestamp = (nowInMilliseconds + _3Days);
    // const key = this.ciForm.get('email')?.value;

    const _data: Candidate = {
      fullName: this.ciForm.get('fullName')?.value,
      email: this.ciForm.get('email')?.value,
      phoneNumber: this.ciForm.get('phoneNumber')?.value || null,
      age: this.ciForm.get('age')?.value || null,
      address: this.ciForm.get('address')?.value || null,
      hobbies: this.ciForm.get('hobbies')?.value || null,
      whyPerfectCandidate: this.ciForm.get('whyPerfectCandidate')?.value || null,
      image: this.imageData() || null,
      createdAt: nowInMilliseconds,
      expiresAt: ExpTimestamp,
    }



    // const sub = {
    //   email: key,
    //   // [key]: {
    //   data: _data,
    //   createdAt: nowInMilliseconds,
    //   expiresAt: ExpTimestamp,
    //   // }
    // }

    const sub = { ..._data };


    // this.candidateInfo().fullName = this.ciForm.get('fullName')?.value;
    // this.candidateInfo().email = this.ciForm.get('email')?.value;
    // this.candidateInfo().phoneNumber = this.ciForm.get('phoneNumber')?.value || null;
    // this.candidateInfo().age = this.ciForm.get('age')?.value || null;
    // this.candidateInfo().address = this.ciForm.get('address')?.value || null;
    // this.candidateInfo().hobbies = this.ciForm.get('hobbies')?.value || null;
    // this.candidateInfo().reason = this.ciForm.get('reason')?.value || null;
    // this.candidateInfo().image = this.imageData() || null;

    // this.personalData = {
    //   ...this.candidateInfo(),
    //   image: this.imageData()
    // };

    return sub;
  }
  // Computed signal that combines form data + image


  private setItemWithExpiration(key: string, value: Candidate) {
    // debugger;
    const _daysForExp: number = 3;
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + _daysForExp);

    const item = {
      value: value,
      expiration: expirationDate.getTime() // Store as a timestamp
    };
    localStorage.setItem(key, JSON.stringify(item));
  }

  private readFileAsDataURL(file: File): void {
    const reader = new FileReader();

    reader.onload = (e: any) => {
      // Just update the signal - computed will handle the rest
      this.imageData.set(e.target.result as Blob);
    };

    reader.readAsDataURL(file);
    console.log('Uploading file:', file.name);
  }

  // ngOnInit() {
  // Add data
  // this.candidateService.addData('candidates', {
  //   fullName: 'Ori',
  //   email: 'o@b.gmail.com'
  // });

  // Subscribe to get data
  // this.candidateService.getAllData('candidates').then(data => {
  //   data.subscribe((x: any)=>{debugger
  //     console.log(x);
  //   });
  // });
  // }

  // async ngOnInit() {
  //   // this.candidateService.setItemWithExpiration('aaa',
  //   // <Candidate>{
  //   //   fullName: 'Gabi',
  //   //   image: null
  //   // });
  //   // this.candidateService.getItemWithExpiration('aaa');

  //   await this.candidateService.addData('candidates',{
  //     fullName: 'Ori',
  //     email: 'o@b.gmail.com'

  //   });

  //   debugger
  //   this.x = await this.candidateService.getAllData('candidates');
  //   console.log('************************');
  //   console.log('X',this.x);
  //   this.candidateService.displayAllItems('candidates', 'person');
  //   console.log('----------------------------------');
  //   this.candidateService.displayAllItems('candidates', 'people');
  //   console.log('************************');

  // }

  onFileSelected(event: any): void {
    // debugger
    const file: File = event.target.files[0] ?? null;
    // this.message = '';
    this.preview = '';

    // Handle file upload
    if (file) {
      if (file.type === 'image/jpeg' || file.type === 'image/png') {
        this.selectedFile = file;
        this.errorMessage = null;
        this.readFileAsDataURL(this.selectedFile);
        // const reader = new FileReader();
        // reader.onload = (e: any) => {
        //   console.log(e.target.result);
        //   this.preview = e.target.result;
        //   // this.preview.image = e.target.result as string;
        // };
        // debugger
        // reader.readAsDataURL(file);
        // console.log('Uploading file:', this.selectedFile.name);


        // let x: Personal = {
        //   fullName: 'Gabi',
        // image: this.preview
        // }

        // this.candidateService.setItemWithExpiration('ddd', this.personalData());

        // setTimeout(() => {
        //   debugger
        // let m: Personal = this.serv.getItemWithExpiration('ddd');
        // let ex: Personal = this.serv.getItemWithExpiration('xxx');
        // }, 5000);


      } else {
        this.selectedFile = null;
        this.errorMessage = 'Only JPEG and PNG files are allowed.';
        // Optionally, clear the input field
        event.target.value = '';
      }
    }
  }

  // Handle file upload to backend
  // selectFile(): void {
  //   if (this.selectedFile) {
  //     // Logic to send this.selectedFile to your backend
  //     const file: File | null = selectedFiles.item(0);

  //     if (file) {
  //       this.preview = '';
  //       this.currentFile = file;

  //       const reader = new FileReader();

  //       reader.onload = (e: any) => {
  //         console.log(e.target.result);
  //         this.preview = e.target.result;
  //       };

  //       reader.readAsDataURL(this.currentFile);
  //     }
  //     console.log('Uploading file:', this.selectedFile.name);
  //   } else {
  //     this.errorMessage = 'Please select a valid image file.';
  //   }
  // }
}



/*
if (selectedFiles) {
    const file: File | null = selectedFiles.item(0);

    if (file) {
      this.preview = '';
      this.currentFile = file;

      const reader = new FileReader();

      reader.onload = (e: any) => {
        console.log(e.target.result);
        this.preview = e.target.result;
      };

      reader.readAsDataURL(this.currentFile);
    }
  }
*/