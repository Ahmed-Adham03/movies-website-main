import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Movies } from './movies/movies';
import { Favorites } from './favorites/favorites';
import { MovieDetails } from './movie-details/movie-details';

export const routes: Routes = [
    { path: '', component: Home },
  { path: 'movies', component: Movies },
  { path: 'favorites', component: Favorites },
  { path: 'movies/:id', component: MovieDetails },
];
