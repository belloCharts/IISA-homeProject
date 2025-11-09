import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import Highcharts, { SeriesColumnOptions } from 'highcharts';
import { IndexedDBService } from '../../services/indexed-db.service';
import { Candidate } from '../../interfaces/candidate.interface';

@Component({
  selector: 'app-charts',
  imports: [],
  templateUrl: './charts.component.html',
  styleUrl: './charts.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ChartsComponent {
  Highcharts: typeof Highcharts = Highcharts;
  title = "HighChartNetworkGraph";
  HC1: any;
  HC2: any;

  constructor(
    private dbService: IndexedDBService
  ) { }

  candidatesData: Candidate[] = [];
  _series: {} = [];
  _categories: {} = [];

  async ngOnInit() {
    // Wait for DB to initialize
    // if (!this.dbService.dbInitialized()) {
    await this.dbService.initDB();

    this.dbService.getAllData().then((r) => {
      this.candidatesData = r;
      this._series = this.buildAgeSeries(r);
      debugger

      const options: any = {
        chart: {
          type: "bar"
        },
        title: {
          text: "Trend of Receipt Budget"
        },
        subtitle: {
          text:
            'Data visualisation for receipt budgeting of the state'
        },
        xAxis: {
          categories: this._categories, //["1-17", "18-25", .. ],
          title: {
            text: null
          }
        },
        yAxis: {
          min: 0,
          title: {
            text: "In Thousand of Rupees",
            align: "high"
          },
          labels: {
            overflow: "justify"
          }
        },
        tooltip: {
          valuePrefix: "Rs. "
        },
        plotOptions: {
          bar: {
            dataLabels: {
              enabled: true
            }
          }
        },
        legend: {
          layout: "vertical",
          align: "right",
          verticalAlign: "top",
          x: -40,
          y: 80,
          floating: true,
          borderWidth: 1,
          backgroundColor:
            Highcharts?.defaultOptions?.legend?.backgroundColor || "#FFFFFF",
          shadow: true
        },
        credits: {
          enabled: false
        },
        // series: this._series,
        // series: [
        //   {
        //     name: 'Population',
        //     data: [
        //       ['Shanghai', 24.2],
        //       ['Beijing', 20.8],
        //       ['Karachi', 14.9],
        //       ['Shenzhen', 13.7],
        //       ['Guangzhou', 13.1],
        //       ['Istanbul', 12.7],
        //       ['Mumbai', 12.4],
        //       ['Moscow', 12.2],
        //       ['São Paulo', 12.0],
        //       ['Delhi', 11.7],
        //       ['Kinshasa', 11.5],
        //       ['Tianjin', 11.2],
        //       ['Lahore', 11.1],
        //       ['Jakarta', 10.6],
        //       ['Dongguan', 10.6],
        //       ['Lagos', 10.6],
        //       ['Bengaluru', 10.3],
        //       ['Seoul', 9.8],
        //       ['Foshan', 9.3],
        //       ['Tokyo', 9.3]
        //     ],
        //   }
        // ]
        series: this._series
      }

      this.HC1 = Highcharts.chart("HighchartsContainer", options);

      const mockCandidates = [
        // --- November 1 (Friday) ---
        { createdAt: 1761955200000 }, // 2025-11-01 00:00:00
        { createdAt: 1761955200000 },
        { createdAt: 1761955200000  },
      
        // --- November 2 (Saturday) ---
        { createdAt: 1762041600000 },
        { createdAt: 1762041600000 },
      
        // --- November 3 (Sunday) ---
        { createdAt: 1762128000000 },
        { createdAt: 1762128000000 },
      
        // --- November 4 (Monday) — Big spike after job post! ---
        { createdAt: 1762214400000 },
        { createdAt: 1762214400000 },
        { createdAt: 1762214400000 },
        { createdAt: 1762214400000 },
        { createdAt: 1762214400000 },
        { createdAt: 1762214400000 },
      
        // --- November 5 (Tuesday) ---
        { createdAt: 1762300800000 },
        { createdAt: 1762300800000 },
        { createdAt: 1762300800000 },
        { createdAt: 1762300800000 },
      
        // --- November 6 (Wednesday) ---
        { createdAt: 1762387200000 },
        { createdAt: 1762387200000 },
        { createdAt: 1762387200000 },
      
        // --- November 7 (Thursday) ---
        { createdAt: 1762473600000 },
        { createdAt: 1762473600000 },
        { createdAt: 1762473600000 },
      
        // --- November 8 (Friday) ---
        { createdAt: 1762560000000 },
        { createdAt: 1762560000000 },
      
        // --- November 9 (Saturday) ---
        { createdAt: 1762646400000 },
        { createdAt: 1762646400000 },
      
        // --- November 10 (Sunday) ---
        { createdAt: 1762732800000 },
      
        // --- November 11 (Monday) ---
        { createdAt: 1762819200000 },
        { createdAt: 1762819200000 },
      
        // --- November 12 (Tuesday) ---
        { createdAt: 1762905600000 },
        { createdAt: 1762905600000 },
        { createdAt: 1762905600000 },
      
        // --- November 13 (Wednesday) ---
        { createdAt: 1762992000000 },
        { createdAt: 1762992000000 },
      ];
      const _options: any = {
        chart: {
          type: 'line',           // Try 'line' first — easier to debug
          zoomType: 'x'
        },
        title: { text: 'Candidate Entry Timeline' },
        xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: { day: '%e %b' },
          title: { text: 'Date' }
        },
        yAxis: {
          title: { text: 'Candidates' },
          min: 0
        },
        tooltip: {
          pointFormat: '<b>{point.y}</b> candidates'
        },
        plotOptions: {
          line: {
            marker: { enabled: true, radius: 6 },
            lineWidth: 3
          }
        },
        series: [{
          name: 'Daily Entries',
          data: this.buildTimelineData(this.candidatesData),
          color: '#ff5722',
          marker: { fillColor: '#ff5722' }
        }]
      }

      this.HC2 = Highcharts.chart("HighchartsContainer2", _options);

      

      // this.dataSource = new MatTableDataSource(res);
      // this.ready.set(true);

      // this.dataSource = effect(() => {
      //   this.dataSource(); // Read signal → triggers effect
      //   this.cdr.detectChanges(); // ← TELL OnPush to check
      //   });
      // setTimeout(() => {
      //   this.cdr.detectChanges();
      // }, 0);
    }
);

  }

  buildTimelineData(candidates: any) {
    const daily = new Map();

      candidates.forEach((c: { createdAt: any; }) => {
        const ts = c.createdAt;
        if (typeof ts !== 'number') return;

        const date = new Date(ts);
        date.setHours(0, 0, 0, 0);
        const key = date.toISOString().split('T')[0]; // '2025-11-01'

        daily.set(key, (daily.get(key) || 0) + 1);
      });

      const result = Array.from(daily.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dateStr, count]) => [
          new Date(dateStr).getTime(),  // CORRECT: number
          count
        ]);

      console.log('Final chart data:', result); // DEBUG
      return result;
  }



  // createData(cArray: Candidate[]): [] {
  //   debugger
  //   const chartData : [name: string, data: []] = [{
  //     name: 'Population',
  //     data: [
  //       // ['Shanghai', 24.2],
  //       // ['Beijing', 20.8],
  //       // ['Karachi', 14.9],
  //     ]
  //   }
  //   ];

  //   cArray.forEach((e) => {
  //     chartData?['data'].push()
  //   });
  //   const chartData = [


  //   return []
  // }

  buildAgeSeries(candidates: Candidate[]): {} {
    // ---- 2a. Choose your buckets (7-10 groups) ----
    // You can tweak the ranges or add more

    let output = [
      {
        name: 'Population',
        data: [
          ['0-17', 1],
          ['18-25', 1],
          // ...
        ]
      }
    ]

    const buckets: { label: string; min: number; max: number }[] = [
      { label: '1-17', min: 1, max: 17 },
      { label: '18-25', min: 18, max: 25 },
      { label: '26-35', min: 26, max: 35 },
      { label: '36-45', min: 36, max: 45 },
      { label: '46-55', min: 46, max: 55 },
      { label: '56-65', min: 56, max: 65 },
      { label: '66-75', min: 66, max: 75 },
      { label: '76+', min: 76, max: 120 },
      // add/remove any bucket you like
    ];

    // ---- 2b. Count candidates per bucket ----
    const counts = buckets.map(b => ({
      ageGroup: b.label,
      count: 0,
    }));

    const uniqueLabels: string[] = [];

    for (const c of candidates) {
      const age = c.age ?? null;
      if (typeof age !== 'number') continue;               // skip null/undefined

      const bucket = buckets.find(b => age >= b.min && age <= b.max);
      if (bucket) {
        const idx = buckets.indexOf(bucket);
        counts[idx].count++;

        // ---- collect label **only once** ----
        if (!uniqueLabels.includes(bucket.label)) {
          // uniqueLabels.push(bucket.label);
        }
      } 
    }

    this._categories = uniqueLabels;

    // ---- 2c. Build Highcharts data array ----
    const chartData: [string, number][] = counts
      .filter(b => b.count > 0)                 // optional: hide empty groups
      .map(b => [b.ageGroup, b.count]);
    // debugger
    // ---- 2d. Return the series object ----
    return [
      {
        name: '',
        data: chartData
      }
    ]




    // [
    //   {
    //     // or 'bar', 'pie', etc.
    //     name: ,
    //     data: chartData,
    //     // optional styling

    //   }
    // ];
  }

}



// series: [{
//   data: [1, 2, 3],
//   type: 'line'
// }]