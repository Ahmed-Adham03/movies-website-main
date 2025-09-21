import { Component, OnInit } from '@angular/core';
import { MovieService } from '../services/movieService';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.css'] // ✅ fixed typo (styleUrl → styleUrls)
})
export class Home implements OnInit {
  moviesRow1: any[] = [];
  moviesRow2: any[] = [];

  constructor(private movieService: MovieService) {}

  ngOnInit(): void {
    // ✅ Popular Movies
    this.movieService.getCategoryContent('movies', 1).subscribe((res: any) => {
      this.moviesRow1 = res.results;
    });

    // ✅ Popular Anime (filtered for family-friendly)
    this.movieService.getCategoryContent('anime', 1).subscribe((res: any) => {
      this.moviesRow2 = res.results.filter((anime: any) => {
        const title = (anime.name || anime.original_name || '').toLowerCase();
        const overview = (anime.overview || '').toLowerCase();
        return !(
          title.includes('school') ||
          title.includes('slice of life') ||
          title.includes('romance') ||
          title.includes('harem') ||
          title.includes('ecchi') ||
          overview.includes('school') ||
          overview.includes('slice of life') ||
          overview.includes('romance') ||
          overview.includes('harem') ||
          overview.includes('ecchi')
        );
      });
    });
  }
}
