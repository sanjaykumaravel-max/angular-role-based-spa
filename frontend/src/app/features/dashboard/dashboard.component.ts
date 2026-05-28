import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { RecordItem, User } from '../../core/models/app.models';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  user: User | null = null;
  records: RecordItem[] = [];
  loading = true;

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getUser();
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    const delay = Number(this.route.snapshot.queryParamMap.get('delay') ?? 1200);
    this.loading = true;

    forkJoin({
      profile: this.userService.getProfile(this.user.userId, delay),
      records: this.userService.getRecords(this.user.userId, this.user.role, delay)
    }).subscribe(({ profile, records }) => {
      this.user = profile;
      this.records = records;
      this.loading = false;
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
