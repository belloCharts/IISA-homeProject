import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
// import { provideIndexedDb, DBConfig } from 'ngx-indexed-db';
import { routes } from './app.routes';
// import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideHighcharts } from 'highcharts-angular';

// const dbConfig: DBConfig = {
//   name: 'candidateDb',
//   version: 1,
//   objectStoresMeta: [{
//     store: 'candidates',
//     storeConfig: { keyPath: 'id', autoIncrement: true },
//     storeSchema: [
//        { name: 'fullName', keypath: 'fullName', options: { unique: false } },
//        { name: 'email', keypath: 'email', options: { unique: true } },
//        { name: 'age', keypath: 'age', options: { unique: false } },
//        { name: 'phoneNumber', keypath: 'phoneNumber', options: { unique: false } },
//        { name: 'address', keypath: 'address', options: { unique: false } },
//        { name: 'hobbies', keypath: 'hobbies', options: { unique: false } },
//        { name: 'reason', keypath: 'reason', options: { unique: false } },
//        { name: 'profileImage', keypath: 'profileImage', options: { unique: false } },       
//     ],
//   }],
// };

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes), provideHighcharts()]
  // providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes), provideIndexedDb(dbConfig)]
};
