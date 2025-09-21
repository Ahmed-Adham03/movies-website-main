import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/** Minimal shape of the TMDB response we use */
export interface TMDBResponse {
  results: any[];
  total_pages: number;
  page: number;
}

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiKey = 'f6b8e450fb40c036b9ffed9ce0e62773';
  private baseUrl = 'https://api.themoviedb.org/3';

  constructor(private http: HttpClient) {}

  /**
   * Strict, family-friendly content fetch by category.
   * Categories supported: 'movies' | 'anime' | 'cartoon' | 'series'
   *
   * This method:
   *  - applies strict discover params server-side (include_adult=false, certification.lte=G, vote_count.gte)
   *  - then runs a client-side scrub to remove items whose title/overview contain suspicious keywords
   */
  getCategoryContent(category: string, page: number = 1): Observable<TMDBResponse> {
    // base params (common)
    const params = new URLSearchParams();
    params.set('api_key', this.apiKey);
    params.set('language', 'en-US');
    params.set('sort_by', 'popularity.desc');
    params.set('include_adult', 'false');   // core adult filter
    params.set('vote_count.gte', '100');    // avoid obscure / low-vote items
    params.set('page', String(page));

    // We'll prefer G-rated content where possible
    // (certification filters are applied for both movie and tv endpoints)
    const endpointDefault = 'discover/movie';
    let endpoint = endpointDefault;

    switch ((category || '').toLowerCase()) {
      case 'movies':
        endpoint = 'discover/movie';
        params.set('certification_country', 'US');
        params.set('certification.lte', 'G'); // G only
        break;

      case 'anime':
        endpoint = 'discover/tv';
        params.set('with_genres', '16');             // Animation
        params.set('with_original_language', 'ja');  // Japanese anime
        params.set('certification_country', 'US');
        params.set('certification.lte', 'G');
        break;

      case 'cartoon':
        endpoint = 'discover/tv';
        params.set('with_genres', '16');             // Animation
        params.set('with_original_language', 'en');  // Western cartoons (English)
        params.set('certification_country', 'US');
        params.set('certification.lte', 'G');
        break;

      case 'series':
        endpoint = 'discover/tv';
        params.set('certification_country', 'US');
        params.set('certification.lte', 'G');
        break;

      default:
        endpoint = 'discover/movie';
        params.set('certification_country', 'US');
        params.set('certification.lte', 'G');
        break;
    }

    const url = `${this.baseUrl}/${endpoint}?${params.toString()}`;

    // client-side scrub: additional safety net for mis-tagged items
    const badWordRegex = /(sex|porn|nude|xxx|erotic|fetish|18\+|adult|hentai|ecchi|harem)/i;

    return this.http.get<TMDBResponse>(url).pipe(
      map((res: TMDBResponse) => {
        if (!res || !Array.isArray(res.results)) return res;

        res.results = res.results.filter((item: any) => {
          // 1) Respect TMDB adult flag
          if (item.adult) return false;

          // 2) Check title / name / original names and overview for bad words
          const title = ((item.title || item.name || item.original_title || item.original_name) || '').toString();
          const overview = (item.overview || '').toString();

          if (badWordRegex.test(title) || badWordRegex.test(overview)) return false;

          // 3) Extra safety: if item has a 'genre_ids' array containing known adult-ish genres (rare), filter it
          // (TMDB doesn't provide an 'adult' genre id; this is just a safety hook if you want to extend)
          // Example: if you decide to blacklist some genre ids, check them here.

          return true;
        });

        return res;
      })
    );
  }
}
