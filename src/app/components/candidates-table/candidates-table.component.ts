import { MatButtonModule } from '@angular/material/button';
import { ChangeDetectorRef, Component, ViewChild, computed, effect, linkedSignal, signal } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IndexedDBService } from '../../services/indexed-db.service';
import { Candidate } from '../../interfaces/candidate.interface';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CandidateComponent } from '../candidate/candidate.component';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSort } from '@angular/material/sort';


export interface EmpFilter {
  name: string;
  options: string[];
  defaultValue: string;
}

export interface filterOption {
  name: string;
  value: string;
  isdefault: boolean;
}

const ELEMENT_DATA: Candidate[] = [];

@Component({
  selector: 'app-candidate-table',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule,

    MatPaginatorModule,
  ],
  standalone: true,
  templateUrl: 'candidates-table.component.html',
  styleUrl: 'candidates-table.component.scss'
})
export class CandidatesTableComponent {
  constructor(
    // private candidateService: CandidatesService,
    public dbService: IndexedDBService,
    private cdr: ChangeDetectorRef
  ) {
    // this.dataSource.filterPredicate = (data: Candidate, filter: string) => {
    //   // Custom filtering logic: e.g., check only specific properties
    //   return data?.fullName?.toString().toLowerCase().includes(filter) ||
    //     data.email.toLowerCase().includes(filter) ||
    //     data.age?.toString().toLowerCase().includes(filter)
    // };
  }



  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  empFilters: Candidate[] = [];

  defaultValue = "All";

  filterDictionary = new Map<string, string>();

  displayedColumns: string[] = ['fullName', 'email', 'phoneNumber', 'age', 'hobbies', 'whyPerfectCandidate', 'actions'];

  filterBy: string = 'fullName';
  filterValue: string = '';
  filteredDataSource: Candidate[] = [];

  filterMap = new Map<keyof Candidate, string>([
    ['age', '3'],
    // ['email', 'All'],
    // ['fullName', 'All'],
    // add more defaults here
  ]);

  filterStrategies: Record<
  keyof Candidate,
  (candidateValue: any, filterValue: string) => boolean
> = {
  age: (val, filter) => String(val) === filter,
  email: (val, filter) => String(val).toLowerCase().includes(filter.toLowerCase()),
  fullName: (val, filter) => String(val).toLowerCase().includes(filter.toLowerCase()),
  // add more...
};

 filteredData = this.filteredDataSource.filter(candidate =>
  Array.from(this.filterMap.entries()).every(([key, filterValue]) => {
    if (!filterValue || filterValue === 'All' || filterValue.trim() === '') {
      return true;
    }
    const strategy = this.filterStrategies[key];
    return strategy ? strategy(candidate[key], filterValue) : true;
  })
);

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }
  dataSource: any = new MatTableDataSource<Candidate>([]);
  dataSourceFilters: any = new MatTableDataSource<Candidate>([]);

  // t: number = 0;

  // Load table
  e = effect(() => {
    // this.ready.set(false);
    const candidates: Candidate[] = this.dbService.candidates();
    this.dataSource.data = this.cloneStructure(candidates);

    this.setupFilterPredicate();


    // if (this.selectedCandidate()?.id) {
    //   // this.viewCandidateInfo(this.selectedCandidate()!);
    // }

    // this.ready.set(true);
  });

  e2 = effect(() => {
    const sel = this.selectedCandidate();
    if (sel?.email) {
      this.refreshSelectedCandidate(sel.email);
    }
  });

  // Keep detail fresh
  // e2 = effect(() => {
  //   const sel = this.selectedCandidate();
  //   if (sel?.email) {
  //     this.refreshSelectedCandidate(sel.email);
  //   }
  // });

  // private async refreshSelectedCandidate(email: string): Promise<void> {
  //   const full = await this.dbService.getCandidateByEmail(email);
  //   if (full) {
  //     this.selectedCandidate.set(full);   // updates detail panel
  //   }
  // }

  private async refreshSelectedCandidate(email: string) {
    const full = await this.dbService.getCandidateByEmail(email); debugger
    if (full) this.selectedCandidateDetail.set(full);
  }

  cloneStructure<T>(arr: T[]): T[] {
    return structuredClone(arr);
  }

  setupFilterPredicate() {
    this.dataSource.filterPredicate = (record: Candidate, filter: string) => {
      try {
        const map = new Map(JSON.parse(filter)) as Map<keyof Candidate, string>;
        for (const [key, value] of map) {
          if (value === 'All') continue;
          const val = record[key] == null ? '' : String(record[key]);
          if (val !== value) return false;
        }
        return true;
      } catch {
        return true;
      }
    };
  }

  // dataSource: MatTableDataSource<Candidate, MatPaginator> = computed(() => {
  //   const candidates = this.dbService.candidates();
  //   const cloned = cloneStructure(candidates);
  //   const ds = new MatTableDataSource(cloned);
  //   ds.paginator = this.paginator; // if you have @ViewChild(MatPaginator) paginator;
  //   return ds;
  // });


  // dataSource = new CandidateDataSource();

  // dataSource = ELEMENT_DATA;
  // xxx = signal<boolean>(false);
  // dataSource = computed(() => this.dbService.candidates());
  // dataSource = signal<Candidate | null>(null);
  // dataSource!: any;

  // dataSource: any = computed(() => this.dbService.candidates());

  selectedCandidate = signal<Candidate | null>(null);
  selectedCandidateDetail = signal<Candidate | null>(null);

  // candidates = toSignal(this.dbService.candidates(), { requireSync: true });

  candidateForm = CandidateComponent.ciForm;
  ready = signal<boolean>(false);
  // async ngOnInit(): Promise<void> {
  //   await this.dbService.initDB(); // Wait for DB + data load
  //   this.dataSource = this.dbService.candidates; // Now safe!
  // }

  //   async ngOnInit() {
  //     await this.dbService.initDB();
  //     // this.dataSource = this.dbService.candidates;

  // this.cdr.detectChanges();
  // this.ready.set(true);
  //     // Subscribe to signal changes and trigger CD
  //     // effect(() => {
  //     //   this.dataSource(); // Read signal → triggers effect
  //     //   this.cdr.markForCheck(); // ← TELL OnPush to check
  //     // });
  //   }
  async ngOnInit111() {
    // Wait for DB to initialize
    // if (!this.dbService.dbInitialized()) {
    await this.dbService.initDB();

    let res: Candidate[];
    this.dbService.getAllData().then((r) => {
      res = r
      // this.dataSource = new MatTableDataSource(res);
      // this.ready.set(true);

      // this.dataSource = effect(() => {
      //   this.dataSource(); // Read signal → triggers effect
      //   this.cdr.detectChanges(); // ← TELL OnPush to check
      //   });
      // setTimeout(() => {
      //   this.cdr.detectChanges();
      // }, 0);
    });

    //const data: Candidate[] = this.dbService.candidates();


    // this.dataSource = this.dbService.candidates();
    // 

    // }

    // await this.dbService.initDB(); // Wait for DB + data load
    // await this.dbService.getAllData().then(list => {

    //   if (list) {
    //     // this.dataSource = list;
    //     // dataSource = this.dbService.candidates;
    //     // this.dbService.refreshCandidates();
    //     // if (list[0]) {
    //     //   this.selectedCandidate() =list[0];
    //     // }

    //   }
    //   console.log('LIST', list)
    // });
  }

  viewCandidateInfo(c: Candidate) {
    this.selectedCandidate.set(c);
  }

  // async viewCandidateInfo(candidate: Candidate): Promise<void> {
  //   // const res = await this.dbService.getCandidateByEmail(candidarte.email);
  //   // if (res) {
  //   //   this.selectedCandidate.set(res);
  //   // }
  //   this.selectedCandidate.set(candidate);
  // };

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

  // ngOnInit() {
  //   this.dataSource.sort = this.sort;

  //   // Custom filter predicate
  //   this.dataSource.filterPredicate = (data: Candidate, filter: string) => {
  //     // Convert filter string to lowercase for case-insensitive matching
  //     const searchString = filter.trim().toLowerCase();

  //     // Check if name, email, or age (converted to string) contains the search string
  //     return data['name'].toLowerCase().includes(searchString) ||
  //            data.email.toLowerCase().includes(searchString) ||
  //            data?.age?.toString().includes(searchString);
  //   };
  // }

  fakeDataSource: Candidate[] = [];

  async addAllCandidates(): Promise<void> {
    const fakeDataSource = [
      {
        id: 1,
        email: "a@aaa.com",
        fullName: "Sarah Johnson",
        phoneNumber: "555-0123",
        age: "28",
        address: "123 Maple Street, Boston, MA",
        hobbies: ["Photography", "Hiking", "Cooking", "Reading", "Yoga"],
        whyPerfectCandidate: "Excellent problem-solving skills and proven track record in team leadership",
        createdAt: Date.now() - 86400000,
        expiresAt: Date.now() + 172800000
      },
      {
        id: 2,
        email: "g@ggg.com",
        fullName: "Michael Chen",
        phoneNumber: "555-0456",
        age: "35",
        address: null,
        hobbies: ["Gaming", "Chess", "Programming", "Music Production", "Basketball", "Traveling"],
        whyPerfectCandidate: "Strong technical background with 10+ years of experience in software development",
        createdAt: Date.now() - 172800000,
        expiresAt: Date.now() + 259200000
      },
      {
        id: 3,
        email: "n@nnn.com",
        fullName: "Emma Rodriguez",
        phoneNumber: null,
        age: "28",
        address: "456 Oak Avenue, Seattle, WA",
        hobbies: ["Painting", "Dancing", "Blogging", "Gardening", "Swimming"],
        whyPerfectCandidate: "Creative thinker with exceptional communication skills and multilingual capabilities",
        createdAt: Date.now() - 259200000,
        expiresAt: Date.now() + 345600000
      },
      {
        id: 4,
        email: "j@jjj.com",
        fullName: "David Kim",
        phoneNumber: "555-0789",
        age: "42",
        address: "789 Pine Road, Austin, TX",
        hobbies: ["Running", "Meditation", "Writing", "Podcasting", "Rock Climbing", "Coffee Roasting"],
        whyPerfectCandidate: "Proven ability to scale businesses with strategic vision and data-driven decision making",
        createdAt: Date.now() - 345600000,
        expiresAt: Date.now() + 432000000
      },
      {
        id: 5,
        email: "e@eee.com",
        fullName: "Olivia Martinez",
        phoneNumber: "555-0321",
        age: "31",
        address: null,
        hobbies: ["Singing", "Volunteering", "Baking", "Fashion Design", "Cycling"],
        whyPerfectCandidate: "Dynamic personality with strong interpersonal skills and passion for community building",
        createdAt: Date.now() - 432000000,
        expiresAt: Date.now() + 518400000
      },
      {
        id: 6,
        email: "i@iii.com",
        fullName: "James Wilson",
        phoneNumber: "555-0654",
        age: "35",
        address: "321 Elm Street, Denver, CO",
        hobbies: ["Golf", "Fishing", "Woodworking", "Photography", "Grilling", "Jazz Music"],
        whyPerfectCandidate: "Detail-oriented professional with exceptional organizational and project management skills",
        createdAt: Date.now() - 518400000,
        expiresAt: Date.now() + 604800000
      },
      {
        id: 7,
        email: "f@fff.com",
        fullName: "Sophia Patel",
        phoneNumber: null,
        age: "26",
        address: "654 Birch Lane, Portland, OR",
        hobbies: ["Yoga", "Poetry", "Film Making", "Skateboarding", "Vegan Cooking"],
        whyPerfectCandidate: "Innovative mindset with fresh perspectives and enthusiasm for continuous learning",
        createdAt: Date.now() - 604800000,
        expiresAt: Date.now() + 691200000
      },
      {
        id: 8,
        email: "z@zzz.com",
        fullName: "Robert Anderson",
        phoneNumber: "555-0987",
        age: "42",
        address: "987 Cedar Court, Miami, FL",
        hobbies: ["Sailing", "Wine Tasting", "History", "Archery", "Astronomy", "Scuba Diving"],
        whyPerfectCandidate: "Seasoned expert with extensive industry knowledge and mentorship capabilities",
        createdAt: Date.now() - 691200000,
        expiresAt: Date.now() + 777600000
      },
      {
        id: 9,
        email: "q@qqq.com",
        fullName: "Ava Thompson",
        phoneNumber: "555-0147",
        age: "29",
        address: null,
        hobbies: ["Martial Arts", "Language Learning", "Street Art", "DJing", "Urban Exploration"],
        whyPerfectCandidate: "Adaptable and resourceful with strong analytical skills and multicultural awareness",
        createdAt: Date.now() - 777600000,
        expiresAt: Date.now() + 864000000
      },
      // {
      //   id: 10,
      //   email: "x@xxx.com",
      //   fullName: "William Lee",
      //   phoneNumber: "555-0258",
      //   age: "31",
      //   address: "159 Willow Way, San Francisco, CA",
      //   hobbies: ["Drone Flying", "3D Printing", "Tech Blogging", "Board Games", "Craft Beer", "Hiking"],
      //   whyPerfectCandidate: "Tech-savvy innovator with entrepreneurial spirit and track record of launching successful projects",
      //   createdAt: Date.now() - 864000000,
      //   expiresAt: Date.now() + 950400000
      // }
    ];
  
    for (const candidate of this.fakeDataSource) {
      await this.dbService.addData(candidate);
      console.log(`Added candidate: ${candidate.fullName}`);
    }
    
    console.log('All candidates added successfully!');
  }

  loadCandidates(): void {


    



  }
  ngOnInit(): void {
    this.loadCandidates()
    // this.empFilters.push({fullName:'fullname',options:this.genders,defaultValue:this.defaultValue});
    // this.empFilters.push({fullName:'email',options:this.email,defaultValue:this.defaultValue});
    // this.empFilters.push({fullName:'age',options:this.departments,defaultValue:this.defaultValue});





  }

  applyEmpFilter(ob: MatSelectChange, empfilter: EmpFilter) {

    this.filterDictionary.set(empfilter.name, ob.value);


    var jsonString = JSON.stringify(Array.from(this.filterDictionary.entries()));

    this.dataSourceFilters.filter = jsonString;
    //console.log(this.filterValues);
  }

  // applyFilter() {
    applyFilter(event: any) {
    // const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
    
    
    // const filterString = JSON.stringify(Array.from(this.filterMap.entries()));
    // this.dataSource.filter = filterString;

if (event && event.target && event.target) {
  const value = event.target.value ?? "";
  this.filterValue = value.trim().toLowerCase(); // normalize
}
    

this.dataSource.filterPredicate = (data: Candidate, filter: string) => {
  // 1. Email – partial, case-insensitive
  const email = (data.email ?? '').toLowerCase();

  // 2. FullName – partial, case-insensitive
  const fullName = (data.fullName ?? '').toLowerCase();

  // 3. Age – **exact match** (convert to string, no spaces)
  const ageMatch = this.filterValue !== '' && String(data.age) === this.filterValue;

  // Return true if **any** field matches
  return (
    email.includes(this.filterValue) ||
    fullName.includes(this.filterValue) ||
    ageMatch
  );
};

    this.dataSource.filter = this.filterValue;
  }

  // onStatusChange(status: string) {
  //   this.filterMap.set('status', status);
  //   this.applyFilter(); // This triggers filterPredicate
  // }

  // onRoleChange(role: string) {
  //   this.filterMap.set('role', role);
  //   this.applyFilter(); // This triggers filterPredicate
  // }




  // FILTER

  // applyFilter(value: string) {
  //   this.dataSource.filter = value;
  // }


  // filterPredicate(data: Candidate, filter: string) {
  //   const value = +filter;
  //   return data['value'] === value;
  // }

  // ngOnInit(): void {
  //   this.dataSource.filterPredicate = this.filterPredicate;

  //   this.dataSource.data = this.dataSource;

  //   this.select.valueChanges.subscribe((value) => this.applyFilter("" + value));
  // }



  // applyFilter(): void {

  //   if (!this.filterValue.trim()) {
  //     this.filteredDataSource = structuredClone(this.dataSource);
  //     return;
  //   }

  //   const searchValue = this.filterValue.toLowerCase().trim();

  //   // this.filteredDataSource = this.dataSource.map().filter((candidate: Candidate) => {

  //   //   const fieldValue = candidate[this.filterBy as keyof Candidate];
  //   //   if (fieldValue === undefined || fieldValue === null) return false;


  //   //   return fieldValue.toString().toLowerCase().includes(searchValue);

  //   // });
  //   this.dataSource.filter = this.filterValue.trim().toLowerCase();

  //   debugger
  // }

  // filterCandidates() {
  //   // Ensure dataSource is MatTableDataSource
  //   if (!(this.dataSource instanceof MatTableDataSource)) {
  //     console.error('dataSource is not MatTableDataSource');
  //     return;
  //   }

  //   // Set custom filter logic
  //   this.ready.set(false);
  //   this.dataSource.filterPredicate = (candidate: Candidate, filter: string) => {
  //     if (!filter) return true;

  //     const fieldValue = candidate[this.filterBy as keyof Candidate];
  //     if (fieldValue == null) return false;

  //     console.log(fieldValue.toString().toLowerCase().includes(filter));
  //     return fieldValue.toString().toLowerCase().includes(filter);
  //   };

  //   const searchValue = this.filterValue.toLowerCase().trim();
  //   // Apply filter
  //   const normalizedSearch = searchValue.trim().toLowerCase();
  //   this.dataSource.filter = normalizedSearch;
  //   this.ready.set(true);
  // debugger
  //   // Assign filtered version (same object, but filtered)
  //   // this.dataSource = this.FdataSource;

  //   // console.log('Filtered count:', this.dataSource.filteredData.length);
  // }

  clearFilter(): void {
    this.filterValue = '';
    this.filterBy = 'fullName';
    this.filteredDataSource = [...this.dataSource];
  }

}


