import { CommonModule } from '@angular/common';
import { Component, Renderer2, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, Validators } from '@angular/forms';
import { CandidateComponent } from '../candidate/candidate.component';
import { IndexedDBService } from '../../services/indexed-db.service';
import { Candidate } from '../../interfaces/candidate.interface';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [FormsModule, CommonModule, CandidateComponent],
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],

})
export class LandingComponent {
  constructor(
    private dbService: IndexedDBService,
    private renderer: Renderer2,) { }
  email = '';
  submitted = false;
  isVisible: boolean = true;
  showWelcome: boolean = true;
  imageData = signal<Blob | null>(null);
  candidate: any;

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

  async findCandidate() {
    await this.dbService.getCandidateByEmail(this.email).then((data) => {

      if (!data) {
        alert('no Candidate found... please fill new submission');
        this.showWelcome = false;
      } else { // Candidate Found 
        const candidateId = data.id;
        const exp = this.isExpSubmission(data.expiresAt);
        if (candidateId && exp) {
          this.dbService.deleteData(candidateId);
        } else {
          this.candidate = data;
          // this.ciForm.setValue(
          //   {
          //     fullName: data?.fullName ? data.fullName : '',
          //     age: data?.age ? data.age : null,
          //     email: data?.email ? data?.email : null,
          //     phoneNumber: data?.phoneNumber ? data.phoneNumber : '',
          //     address: data?.address ? data.address : null,
          //     hobbies: data?.hobbies ? data.hobbies : null,
          //     whyPerfectCandidate: data?.whyPerfectCandidate ? data.whyPerfectCandidate : '',
          //     image: null
          //   }
          // );


          // if (data && data.image) {
          //   this.loadImageFromDB(data.image);
          // }

          this.showWelcome = false;
        }
      }
    });

  }

  isExpSubmission(expInMilliseconds: number): boolean {
    // Checking submission less then 3 days
    const nowInMilliseconds = new Date().getTime();
    const _3Days = (3 * 24 * 60 * 60 * 1000);
    // console.log( (nowInMilliseconds - expInMilliseconds >= _3Days)? 'old' : 'new' , '   3Days',_3Days);
    return (nowInMilliseconds - expInMilliseconds >= _3Days)
  }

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

  onPrimary() {
    console.log('p');
    this.showWelcome = false;
  }
  onSecondary() {
    console.log('s');
    this.isVisible = false;
  }
}