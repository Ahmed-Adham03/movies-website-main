import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../services/movieService';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movies.html',
  styleUrls: ['./movies.css']
})
export class Movies implements OnInit {
  movies: any[] = [];
  currentPage = 1;
  totalPages = 1;
  favorites: Set<number> = new Set();

  // ✅ Category filter only
  selectedCategory: string = 'movies'; // default category
  categories = ['movies', 'anime', 'cartoon', 'series'];

  constructor(private movieService: MovieService) {}

  ngOnInit(): void {
    this.loadMovies();
  }

  loadMovies(page: number = 1): void {
    this.movieService.getCategoryContent(this.selectedCategory, page).subscribe((res: any) => {
      this.movies = (res.results || []).slice(0, 12); // show only 12 per page
      this.totalPages = res.total_pages;
      this.currentPage = page;
    });
  }

  selectCategory(cat: string): void {
  if (this.selectedCategory !== cat) {
    this.selectedCategory = cat;
    this.applyFilters();
  }
}


  applyFilters(): void {
    this.currentPage = 1;
    this.loadMovies();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.loadMovies(this.currentPage + 1);
  }

  prevPage(): void {
    if (this.currentPage > 1) this.loadMovies(this.currentPage - 1);
  }

  toggleFavorite(id: number): void {
    this.favorites.has(id) ? this.favorites.delete(id) : this.favorites.add(id);
  }

  isFavorite(id: number): boolean {
    return this.favorites.has(id);
  }
}
