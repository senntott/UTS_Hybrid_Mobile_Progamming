import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class BranchService {
  private readonly http = inject(HttpClient);

  apiUrl = 'https://ubaya.fun/hybrid/160424067/simobile';

  branchList(): Observable<any> {
    return this.http.get(this.apiUrl + '/branches.php');
  }
}