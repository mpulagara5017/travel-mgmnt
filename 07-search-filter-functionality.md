# Search & Filter Functionality - Tour & Event Management MVP

## Document Overview
This document provides complete specifications for all search, filter, and listing functionalities across the Tour & Event Management platform.

---

## 1. Search Features Overview

### 1.1 Search Locations in Application

| Location | Search Type | Description |
|----------|-------------|-------------|
| **Home Page** | Quick Search | Hero section search bar |
| **Tour Listing** | Full Search | Complete search with filters |
| **Admin Tours** | Admin Search | Backend tour management |
| **Admin Bookings** | Booking Search | Find bookings |
| **Admin Customers** | Customer Search | Find customers |

---

## 2. Public Website Search

### 2.1 Home Page Quick Search

```
┌─────────────────────────────────────────────────────────────────────┐
│                        QUICK SEARCH BAR                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────┐ ┌───────────┐ │
│  │ 🔍 Where to?    │ │ 📅 When?        │ │ 👥 Guests│ │  Search   │ │
│  │                 │ │                 │ │          │ │           │ │
│  │ [Paris_______]  │ │ [Select dates_] │ │ [2 ▼___] │ │ [🔍_____] │ │
│  │                 │ │                 │ │          │ │           │ │
│  └─────────────────┘ └─────────────────┘ └──────────┘ └───────────┘ │
│                                                                       │
│  Autocomplete suggestions:                                           │
│  ┌─────────────────────────────────────┐                            │
│  │ 📍 Paris, France                    │                            │
│  │ 📍 Paris Walking Tour               │                            │
│  │ 📍 Paris Museum Experience          │                            │
│  └─────────────────────────────────────┘                            │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

#### Quick Search Fields

| Field | Type | Behavior |
|-------|------|----------|
| **Where to?** | Text + Autocomplete | Searches locations, tour names |
| **When?** | Date Range Picker | Optional, filters available dates |
| **Guests** | Dropdown | 1-20 guests |
| **Search Button** | Action | Redirects to listing with params |

#### Autocomplete Specification

```javascript
// Autocomplete Configuration
{
    minChars: 2,                    // Start search after 2 characters
    debounceMs: 300,                // Wait 300ms after typing stops
    maxResults: 8,                  // Show max 8 suggestions
    categories: [
        { type: 'location', icon: '📍', priority: 1 },
        { type: 'tour', icon: '🎫', priority: 2 },
        { type: 'category', icon: '📂', priority: 3 }
    ]
}
```

---

### 2.2 Tour Listing Page - Full Search & Filters

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           TOUR LISTING PAGE                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         SEARCH BAR                                       ││
│  │  ┌─────────────────────────────────────────────────────────┐ ┌────────┐││
│  │  │ 🔍 Search tours, destinations, activities...            │ │ Search │││
│  │  └─────────────────────────────────────────────────────────┘ └────────┘││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│  ┌──────────────────┐  ┌────────────────────────────────────────────────────┐│
│  │                  │  │                                                    ││
│  │  FILTER SIDEBAR  │  │  RESULTS AREA                                      ││
│  │                  │  │                                                    ││
│  │  ┌────────────┐  │  │  ┌──────────────────────────────────────────────┐ ││
│  │  │ CATEGORIES │  │  │  │ Showing 1-12 of 156 tours                    │ ││
│  │  │            │  │  │  │                                              │ ││
│  │  │ ☑ Tours    │  │  │  │ Sort: [Recommended ▼]    View: [▦] [≡]      │ ││
│  │  │ ☐ Events   │  │  │  └──────────────────────────────────────────────┘ ││
│  │  │ ☐ Activities│ │  │                                                    ││
│  │  │ ☐ Day Trips│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ││
│  │  └────────────┘  │  │  │  Tour   │ │  Tour   │ │  Tour   │ │  Tour   │ ││
│  │                  │  │  │   1     │ │   2     │ │   3     │ │   4     │ ││
│  │  ┌────────────┐  │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ ││
│  │  │ PRICE      │  │  │                                                    ││
│  │  │            │  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ││
│  │  │ $0 ══●══ $500│ │  │  │  Tour   │ │  Tour   │ │  Tour   │ │  Tour   │ ││
│  │  │            │  │  │  │   5     │ │   6     │ │   7     │ │   8     │ ││
│  │  │ Min: $50   │  │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ ││
│  │  │ Max: $300  │  │  │                                                    ││
│  │  └────────────┘  │  │  ┌──────────────────────────────────────────────┐ ││
│  │                  │  │  │          PAGINATION                          │ ││
│  │  ┌────────────┐  │  │  │    ← 1  2  3  4  5  ...  13  →             │ ││
│  │  │ DATE RANGE │  │  │  └──────────────────────────────────────────────┘ ││
│  │  │            │  │  │                                                    ││
│  │  │ From:      │  │  └────────────────────────────────────────────────────┘│
│  │  │ [________] │  │                                                        │
│  │  │ To:        │  │                                                        │
│  │  │ [________] │  │                                                        │
│  │  └────────────┘  │                                                        │
│  │                  │                                                        │
│  │  ┌────────────┐  │                                                        │
│  │  │ DURATION   │  │                                                        │
│  │  │            │  │                                                        │
│  │  │ ○ Any      │  │                                                        │
│  │  │ ○ Half-day │  │                                                        │
│  │  │ ○ Full-day │  │                                                        │
│  │  │ ○ 2-3 days │  │                                                        │
│  │  │ ○ 4-7 days │  │                                                        │
│  │  │ ○ 7+ days  │  │                                                        │
│  │  └────────────┘  │                                                        │
│  │                  │                                                        │
│  │  ┌────────────┐  │                                                        │
│  │  │ RATING     │  │                                                        │
│  │  │            │  │                                                        │
│  │  │ ☑ ★★★★★    │  │                                                        │
│  │  │ ☑ ★★★★☆    │  │                                                        │
│  │  │ ☐ ★★★☆☆    │  │                                                        │
│  │  │ ☐ ★★☆☆☆    │  │                                                        │
│  │  └────────────┘  │                                                        │
│  │                  │                                                        │
│  │  ┌────────────┐  │                                                        │
│  │  │ LOCATION   │  │                                                        │
│  │  │            │  │                                                        │
│  │  │ [Select ▼] │  │                                                        │
│  │  └────────────┘  │                                                        │
│  │                  │                                                        │
│  │  ┌────────────┐  │                                                        │
│  │  │ LANGUAGE   │  │                                                        │
│  │  │            │  │                                                        │
│  │  │ ☑ English  │  │                                                        │
│  │  │ ☐ Spanish  │  │                                                        │
│  │  │ ☐ French   │  │                                                        │
│  │  └────────────┘  │                                                        │
│  │                  │                                                        │
│  │  [Clear All]     │                                                        │
│  │  [Apply Filters] │                                                        │
│  │                  │                                                        │
│  └──────────────────┘                                                        │
│                                                                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Filter Specifications

### 3.1 All Available Filters

| Filter | Type | Options | Default |
|--------|------|---------|---------|
| **Search Query** | Text | Free text | Empty |
| **Categories** | Multi-select Checkbox | Tours, Events, Activities, Day Trips | All selected |
| **Price Range** | Dual Range Slider | $0 - $5000 | Full range |
| **Date Range** | Date Picker (From-To) | Any future date | None |
| **Duration** | Single-select Radio | Half-day, Full-day, 2-3 days, 4-7 days, 7+ days | Any |
| **Rating** | Multi-select Checkbox | 5★, 4★+, 3★+ | All |
| **Location** | Searchable Dropdown | All locations | All |
| **Language** | Multi-select Checkbox | English, Spanish, French, etc. | All |
| **Difficulty** | Single-select Radio | Easy, Moderate, Challenging | Any |
| **Group Size** | Number Input | 1-50 | None |
| **Availability** | Toggle | Available only | Off |

### 3.2 Filter Details

#### 3.2.1 Category Filter
```typescript
interface CategoryFilter {
    id: number;
    name: string;
    slug: string;
    count: number;      // Number of tours in category
    icon: string;       // Icon class
    selected: boolean;
}

// Example
const categories: CategoryFilter[] = [
    { id: 1, name: 'Tours', slug: 'tours', count: 45, icon: 'bi-map', selected: true },
    { id: 2, name: 'Events', slug: 'events', count: 23, icon: 'bi-calendar-event', selected: false },
    { id: 3, name: 'Activities', slug: 'activities', count: 67, icon: 'bi-bicycle', selected: false },
    { id: 4, name: 'Day Trips', slug: 'day-trips', count: 34, icon: 'bi-sun', selected: false },
];
```

#### 3.2.2 Price Range Filter
```typescript
interface PriceRangeFilter {
    min: number;
    max: number;
    step: number;
    currency: string;
    selectedMin: number;
    selectedMax: number;
}

// Configuration
const priceRange: PriceRangeFilter = {
    min: 0,
    max: 5000,
    step: 10,
    currency: 'USD',
    selectedMin: 0,
    selectedMax: 5000
};
```

#### 3.2.3 Date Range Filter
```typescript
interface DateRangeFilter {
    fromDate: Date | null;
    toDate: Date | null;
    minDate: Date;          // Today
    maxDate: Date;          // Today + 2 years
    disabledDates: Date[];  // Holidays, etc.
}
```

#### 3.2.4 Duration Filter
```typescript
enum DurationOption {
    Any = 'any',
    HalfDay = 'half-day',       // < 4 hours
    FullDay = 'full-day',       // 4-8 hours
    TwoToThreeDays = '2-3-days',
    FourToSevenDays = '4-7-days',
    SevenPlusDays = '7-plus-days'
}

interface DurationFilter {
    options: {
        value: DurationOption;
        label: string;
        minMinutes: number;
        maxMinutes: number;
    }[];
    selected: DurationOption;
}

const durationOptions = [
    { value: 'any', label: 'Any Duration', minMinutes: 0, maxMinutes: null },
    { value: 'half-day', label: 'Half Day (< 4 hrs)', minMinutes: 0, maxMinutes: 240 },
    { value: 'full-day', label: 'Full Day (4-8 hrs)', minMinutes: 240, maxMinutes: 480 },
    { value: '2-3-days', label: '2-3 Days', minMinutes: 1440, maxMinutes: 4320 },
    { value: '4-7-days', label: '4-7 Days', minMinutes: 5760, maxMinutes: 10080 },
    { value: '7-plus-days', label: '7+ Days', minMinutes: 10080, maxMinutes: null },
];
```

#### 3.2.5 Rating Filter
```typescript
interface RatingFilter {
    options: {
        value: number;
        label: string;
        count: number;
    }[];
    selectedValues: number[];
}

const ratingOptions = [
    { value: 5, label: '★★★★★ (5 stars)', count: 45 },
    { value: 4, label: '★★★★☆ (4+ stars)', count: 89 },
    { value: 3, label: '★★★☆☆ (3+ stars)', count: 112 },
];
```

#### 3.2.6 Location Filter
```typescript
interface LocationFilter {
    id: number;
    name: string;
    country: string;
    region: string;
    tourCount: number;
}

// Searchable dropdown with grouping by country
const locations: LocationFilter[] = [
    { id: 1, name: 'Paris', country: 'France', region: 'Île-de-France', tourCount: 34 },
    { id: 2, name: 'Nice', country: 'France', region: 'Provence', tourCount: 12 },
    { id: 3, name: 'London', country: 'United Kingdom', region: 'England', tourCount: 28 },
    // ...
];
```

---

## 4. Sort Options

### 4.1 Available Sort Options

| Sort Option | Value | Description | SQL Order |
|-------------|-------|-------------|-----------|
| **Recommended** | `recommended` | Algorithm-based | Score DESC |
| **Price: Low to High** | `price_asc` | Cheapest first | BasePrice ASC |
| **Price: High to Low** | `price_desc` | Most expensive first | BasePrice DESC |
| **Rating** | `rating` | Highest rated first | AverageRating DESC |
| **Most Popular** | `popularity` | Most booked | TotalBookings DESC |
| **Newest** | `newest` | Recently added | CreatedAt DESC |
| **Duration: Short to Long** | `duration_asc` | Shortest first | DurationMinutes ASC |
| **Duration: Long to Short** | `duration_desc` | Longest first | DurationMinutes DESC |

### 4.2 Recommendation Algorithm

```csharp
public class TourRecommendationService
{
    public decimal CalculateRecommendationScore(Tour tour)
    {
        decimal score = 0;

        // Base score from rating (0-50 points)
        score += tour.AverageRating * 10;

        // Popularity bonus (0-20 points)
        score += Math.Min(tour.TotalBookings / 10, 20);

        // Recency bonus (0-15 points)
        var daysSinceCreated = (DateTime.UtcNow - tour.CreatedAt).Days;
        score += Math.Max(0, 15 - (daysSinceCreated / 30));

        // Featured bonus (0-10 points)
        if (tour.IsFeatured) score += 10;

        // Review count bonus (0-5 points)
        score += Math.Min(tour.TotalReviews / 20, 5);

        return score;
    }
}
```

---

## 5. Pagination

### 5.1 Pagination Configuration

```typescript
interface PaginationConfig {
    pageSize: number;           // Items per page
    pageSizeOptions: number[];  // Available page sizes
    maxVisiblePages: number;    // Max page numbers to show
    showFirstLast: boolean;     // Show first/last buttons
    showPrevNext: boolean;      // Show prev/next buttons
}

const paginationConfig: PaginationConfig = {
    pageSize: 12,
    pageSizeOptions: [12, 24, 48],
    maxVisiblePages: 5,
    showFirstLast: true,
    showPrevNext: true
};
```

### 5.2 Pagination Response

```typescript
interface PaginatedResponse<T> {
    items: T[];
    pagination: {
        currentPage: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
    filters: AppliedFilters;
    sort: SortOption;
}
```

---

## 6. URL Query Parameters

### 6.1 URL Structure

```
/tours?q=paris&categories=1,2&priceMin=50&priceMax=300&dateFrom=2024-03-01&dateTo=2024-03-15&duration=full-day&rating=4,5&location=1&language=en&sort=rating&page=1&pageSize=12
```

### 6.2 Query Parameter Mapping

| Parameter | Type | Example | Description |
|-----------|------|---------|-------------|
| `q` | string | `paris` | Search query |
| `categories` | string (CSV) | `1,2,3` | Category IDs |
| `priceMin` | number | `50` | Minimum price |
| `priceMax` | number | `300` | Maximum price |
| `dateFrom` | date | `2024-03-01` | Start date (ISO format) |
| `dateTo` | date | `2024-03-15` | End date (ISO format) |
| `duration` | string | `full-day` | Duration filter |
| `rating` | string (CSV) | `4,5` | Minimum ratings |
| `location` | number | `1` | Location ID |
| `language` | string (CSV) | `en,es` | Language codes |
| `difficulty` | string | `easy` | Difficulty level |
| `sort` | string | `rating` | Sort option |
| `page` | number | `1` | Current page |
| `pageSize` | number | `12` | Items per page |

### 6.3 URL State Management

```typescript
// Filter State Manager
class FilterStateManager {
    private filters: FilterState;

    // Parse URL to filters
    parseFromUrl(searchParams: URLSearchParams): FilterState {
        return {
            query: searchParams.get('q') || '',
            categories: this.parseIntArray(searchParams.get('categories')),
            priceRange: {
                min: parseInt(searchParams.get('priceMin') || '0'),
                max: parseInt(searchParams.get('priceMax') || '5000')
            },
            dateRange: {
                from: this.parseDate(searchParams.get('dateFrom')),
                to: this.parseDate(searchParams.get('dateTo'))
            },
            duration: searchParams.get('duration') || 'any',
            ratings: this.parseIntArray(searchParams.get('rating')),
            location: parseInt(searchParams.get('location') || '0'),
            languages: this.parseStringArray(searchParams.get('language')),
            sort: searchParams.get('sort') || 'recommended',
            page: parseInt(searchParams.get('page') || '1'),
            pageSize: parseInt(searchParams.get('pageSize') || '12')
        };
    }

    // Convert filters to URL
    toUrl(filters: FilterState): string {
        const params = new URLSearchParams();

        if (filters.query) params.set('q', filters.query);
        if (filters.categories.length) params.set('categories', filters.categories.join(','));
        if (filters.priceRange.min > 0) params.set('priceMin', filters.priceRange.min.toString());
        if (filters.priceRange.max < 5000) params.set('priceMax', filters.priceRange.max.toString());
        // ... other filters

        return params.toString();
    }
}
```

---

## 7. API Specifications

### 7.1 Search Tours API

```
GET /api/tours/search
```

#### Request Parameters

```typescript
interface SearchToursRequest {
    // Text search
    q?: string;                     // Search query

    // Filters
    categories?: number[];          // Category IDs
    priceMin?: number;              // Minimum price
    priceMax?: number;              // Maximum price
    dateFrom?: string;              // ISO date string
    dateTo?: string;                // ISO date string
    duration?: string;              // Duration enum
    ratings?: number[];             // Minimum ratings
    locationId?: number;            // Location ID
    languages?: string[];           // Language codes
    difficulty?: string;            // Difficulty level
    availableOnly?: boolean;        // Only with availability

    // Pagination
    page?: number;                  // Page number (1-based)
    pageSize?: number;              // Items per page

    // Sorting
    sortBy?: string;                // Sort field
    sortDirection?: 'asc' | 'desc'; // Sort direction
}
```

#### Response

```typescript
interface SearchToursResponse {
    success: boolean;
    data: {
        tours: TourListItem[];
        pagination: {
            currentPage: number;
            pageSize: number;
            totalItems: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
        facets: {
            categories: FacetItem[];
            locations: FacetItem[];
            priceRanges: PriceRangeFacet;
            ratings: FacetItem[];
        };
        appliedFilters: AppliedFilter[];
    };
}

interface TourListItem {
    id: number;
    title: string;
    slug: string;
    shortDescription: string;
    primaryImageUrl: string;
    thumbnailUrl: string;
    location: string;
    duration: string;
    basePrice: number;
    discountedPrice?: number;
    currency: string;
    averageRating: number;
    totalReviews: number;
    isFeatured: boolean;
    isAvailable: boolean;
    nextAvailableDate?: string;
    categories: string[];
}

interface FacetItem {
    id: number | string;
    name: string;
    count: number;
    selected: boolean;
}
```

### 7.2 Autocomplete API

```
GET /api/tours/autocomplete?q={query}
```

#### Response

```typescript
interface AutocompleteResponse {
    success: boolean;
    data: {
        suggestions: AutocompleteSuggestion[];
    };
}

interface AutocompleteSuggestion {
    type: 'tour' | 'location' | 'category';
    id: number;
    text: string;
    subtitle?: string;      // e.g., "Paris, France" for locations
    icon: string;
    url: string;
}
```

### 7.3 Filter Options API

```
GET /api/tours/filter-options
```

#### Response

```typescript
interface FilterOptionsResponse {
    success: boolean;
    data: {
        categories: CategoryOption[];
        locations: LocationOption[];
        languages: LanguageOption[];
        difficulties: DifficultyOption[];
        priceRange: {
            min: number;
            max: number;
            currency: string;
        };
        durationOptions: DurationOption[];
    };
}
```

---

## 8. Backend Implementation

### 8.1 Search Service

```csharp
public class TourSearchService : ITourSearchService
{
    private readonly ApplicationDbContext _context;
    private readonly IMemoryCache _cache;

    public async Task<SearchToursResponse> SearchAsync(SearchToursRequest request)
    {
        var query = _context.Tours
            .Include(t => t.Category)
            .Include(t => t.Location)
            .Include(t => t.Images.Where(i => i.IsPrimary))
            .Where(t => t.IsActive);

        // Apply text search
        if (!string.IsNullOrWhiteSpace(request.Query))
        {
            var searchTerm = request.Query.ToLower();
            query = query.Where(t =>
                t.Title.ToLower().Contains(searchTerm) ||
                t.ShortDescription.ToLower().Contains(searchTerm) ||
                t.Location.Name.ToLower().Contains(searchTerm) ||
                t.Category.Name.ToLower().Contains(searchTerm));
        }

        // Apply category filter
        if (request.Categories?.Any() == true)
        {
            query = query.Where(t => request.Categories.Contains(t.CategoryId));
        }

        // Apply price range filter
        if (request.PriceMin.HasValue)
        {
            query = query.Where(t => t.BasePrice >= request.PriceMin.Value);
        }
        if (request.PriceMax.HasValue)
        {
            query = query.Where(t => t.BasePrice <= request.PriceMax.Value);
        }

        // Apply date range filter
        if (request.DateFrom.HasValue || request.DateTo.HasValue)
        {
            query = query.Where(t => t.Schedules.Any(s =>
                s.Status == ScheduleStatus.Available &&
                (!request.DateFrom.HasValue || s.Date >= request.DateFrom.Value) &&
                (!request.DateTo.HasValue || s.Date <= request.DateTo.Value)));
        }

        // Apply duration filter
        if (!string.IsNullOrEmpty(request.Duration) && request.Duration != "any")
        {
            var (minMinutes, maxMinutes) = GetDurationRange(request.Duration);
            query = query.Where(t =>
                t.DurationMinutes >= minMinutes &&
                (maxMinutes == null || t.DurationMinutes <= maxMinutes));
        }

        // Apply rating filter
        if (request.MinRating.HasValue)
        {
            query = query.Where(t => t.AverageRating >= request.MinRating.Value);
        }

        // Apply location filter
        if (request.LocationId.HasValue)
        {
            query = query.Where(t => t.LocationId == request.LocationId.Value);
        }

        // Apply language filter
        if (request.Languages?.Any() == true)
        {
            query = query.Where(t =>
                request.Languages.Any(l => t.Languages.Contains(l)));
        }

        // Get total count before pagination
        var totalItems = await query.CountAsync();

        // Apply sorting
        query = ApplySorting(query, request.SortBy, request.SortDirection);

        // Apply pagination
        var tours = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync();

        // Get facets
        var facets = await GetFacetsAsync(request);

        return new SearchToursResponse
        {
            Tours = tours.Select(MapToListItem).ToList(),
            Pagination = new PaginationInfo
            {
                CurrentPage = request.Page,
                PageSize = request.PageSize,
                TotalItems = totalItems,
                TotalPages = (int)Math.Ceiling(totalItems / (double)request.PageSize)
            },
            Facets = facets
        };
    }

    private IQueryable<Tour> ApplySorting(
        IQueryable<Tour> query,
        string sortBy,
        string sortDirection)
    {
        return sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(t => t.BasePrice),
            "price_desc" => query.OrderByDescending(t => t.BasePrice),
            "rating" => query.OrderByDescending(t => t.AverageRating),
            "popularity" => query.OrderByDescending(t => t.TotalBookings),
            "newest" => query.OrderByDescending(t => t.CreatedAt),
            "duration_asc" => query.OrderBy(t => t.DurationMinutes),
            "duration_desc" => query.OrderByDescending(t => t.DurationMinutes),
            _ => query.OrderByDescending(t => t.RecommendationScore) // Default: recommended
        };
    }
}
```

### 8.2 Full-Text Search (SQL Server)

```sql
-- Create full-text catalog and index
CREATE FULLTEXT CATALOG TourSearchCatalog AS DEFAULT;

CREATE FULLTEXT INDEX ON Tours (
    Title LANGUAGE 1033,
    ShortDescription LANGUAGE 1033,
    FullDescription LANGUAGE 1033
)
KEY INDEX PK_Tours
ON TourSearchCatalog
WITH CHANGE_TRACKING AUTO;

-- Search stored procedure
CREATE PROCEDURE sp_SearchTours
    @SearchTerm NVARCHAR(200),
    @CategoryIds NVARCHAR(100) = NULL,
    @PriceMin DECIMAL(10,2) = NULL,
    @PriceMax DECIMAL(10,2) = NULL,
    @DateFrom DATE = NULL,
    @DateTo DATE = NULL,
    @LocationId INT = NULL,
    @MinRating DECIMAL(3,2) = NULL,
    @SortBy NVARCHAR(50) = 'recommended',
    @Page INT = 1,
    @PageSize INT = 12
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    -- Parse category IDs
    DECLARE @Categories TABLE (Id INT);
    IF @CategoryIds IS NOT NULL
    BEGIN
        INSERT INTO @Categories
        SELECT value FROM STRING_SPLIT(@CategoryIds, ',');
    END

    ;WITH SearchResults AS (
        SELECT
            t.*,
            -- Full-text search ranking
            CASE
                WHEN @SearchTerm IS NOT NULL AND @SearchTerm != ''
                THEN ISNULL(KEY_TBL.RANK, 0)
                ELSE 0
            END AS SearchRank,
            -- Recommendation score
            (t.AverageRating * 10) +
            (CASE WHEN t.IsFeatured = 1 THEN 10 ELSE 0 END) +
            (t.TotalReviews / 10) AS RecommendationScore,
            ROW_NUMBER() OVER (
                ORDER BY
                    CASE @SortBy
                        WHEN 'price_asc' THEN t.BasePrice
                        WHEN 'duration_asc' THEN t.DurationMinutes
                    END ASC,
                    CASE @SortBy
                        WHEN 'price_desc' THEN t.BasePrice
                        WHEN 'duration_desc' THEN t.DurationMinutes
                    END DESC,
                    CASE @SortBy
                        WHEN 'rating' THEN t.AverageRating
                        WHEN 'newest' THEN DATEDIFF(DAY, t.CreatedAt, GETUTCDATE())
                        WHEN 'popularity' THEN t.TotalBookings
                    END DESC,
                    CASE
                        WHEN @SortBy = 'recommended' OR @SortBy IS NULL
                        THEN (t.AverageRating * 10) + (CASE WHEN t.IsFeatured = 1 THEN 10 ELSE 0 END)
                    END DESC
            ) AS RowNum
        FROM Tours t
        LEFT JOIN FREETEXTTABLE(Tours, (Title, ShortDescription, FullDescription), @SearchTerm) AS KEY_TBL
            ON t.Id = KEY_TBL.[KEY]
        WHERE t.IsActive = 1
            -- Text search
            AND (@SearchTerm IS NULL OR @SearchTerm = '' OR KEY_TBL.RANK IS NOT NULL)
            -- Category filter
            AND (@CategoryIds IS NULL OR t.CategoryId IN (SELECT Id FROM @Categories))
            -- Price filter
            AND (@PriceMin IS NULL OR t.BasePrice >= @PriceMin)
            AND (@PriceMax IS NULL OR t.BasePrice <= @PriceMax)
            -- Location filter
            AND (@LocationId IS NULL OR t.LocationId = @LocationId)
            -- Rating filter
            AND (@MinRating IS NULL OR t.AverageRating >= @MinRating)
            -- Date availability
            AND (@DateFrom IS NULL OR EXISTS (
                SELECT 1 FROM TourSchedules s
                WHERE s.TourId = t.Id
                AND s.Status = 1 -- Available
                AND s.Date >= @DateFrom
                AND (@DateTo IS NULL OR s.Date <= @DateTo)
            ))
    )
    SELECT *,
        (SELECT COUNT(*) FROM SearchResults) AS TotalCount
    FROM SearchResults
    WHERE RowNum BETWEEN @Offset + 1 AND @Offset + @PageSize
    ORDER BY RowNum;
END
```

---

## 9. Frontend Implementation

### 9.1 Filter Component (Blazor)

```csharp
@* FilterSidebar.razor *@

@inject NavigationManager Navigation
@inject ITourSearchService SearchService

<div class="filter-sidebar">
    <!-- Search -->
    <div class="filter-section">
        <h4>Search</h4>
        <input type="text"
               @bind="Filters.Query"
               @bind:event="oninput"
               @onkeyup="OnSearchKeyUp"
               placeholder="Search tours..."
               class="form-control" />
    </div>

    <!-- Categories -->
    <div class="filter-section">
        <h4>Categories</h4>
        @foreach (var category in Categories)
        {
            <div class="form-check">
                <input type="checkbox"
                       id="cat-@category.Id"
                       checked="@Filters.Categories.Contains(category.Id)"
                       @onchange="@(e => ToggleCategory(category.Id, (bool)e.Value!))"
                       class="form-check-input" />
                <label for="cat-@category.Id" class="form-check-label">
                    @category.Name (@category.Count)
                </label>
            </div>
        }
    </div>

    <!-- Price Range -->
    <div class="filter-section">
        <h4>Price Range</h4>
        <div class="price-range-slider">
            <input type="range"
                   min="0"
                   max="5000"
                   step="10"
                   @bind="Filters.PriceMin"
                   @bind:event="oninput"
                   @onchange="ApplyFilters" />
            <input type="range"
                   min="0"
                   max="5000"
                   step="10"
                   @bind="Filters.PriceMax"
                   @bind:event="oninput"
                   @onchange="ApplyFilters" />
        </div>
        <div class="price-labels">
            <span>$@Filters.PriceMin</span>
            <span>$@Filters.PriceMax</span>
        </div>
    </div>

    <!-- Date Range -->
    <div class="filter-section">
        <h4>Date Range</h4>
        <input type="date"
               @bind="Filters.DateFrom"
               min="@DateTime.Today.ToString("yyyy-MM-dd")"
               class="form-control mb-2" />
        <input type="date"
               @bind="Filters.DateTo"
               min="@(Filters.DateFrom?.ToString("yyyy-MM-dd") ?? DateTime.Today.ToString("yyyy-MM-dd"))"
               class="form-control" />
    </div>

    <!-- Duration -->
    <div class="filter-section">
        <h4>Duration</h4>
        @foreach (var option in DurationOptions)
        {
            <div class="form-check">
                <input type="radio"
                       name="duration"
                       id="dur-@option.Value"
                       checked="@(Filters.Duration == option.Value)"
                       @onchange="@(() => SetDuration(option.Value))"
                       class="form-check-input" />
                <label for="dur-@option.Value" class="form-check-label">
                    @option.Label
                </label>
            </div>
        }
    </div>

    <!-- Rating -->
    <div class="filter-section">
        <h4>Rating</h4>
        @foreach (var rating in new[] { 5, 4, 3 })
        {
            <div class="form-check">
                <input type="checkbox"
                       id="rating-@rating"
                       checked="@Filters.MinRatings.Contains(rating)"
                       @onchange="@(e => ToggleRating(rating, (bool)e.Value!))"
                       class="form-check-input" />
                <label for="rating-@rating" class="form-check-label">
                    @(new string('★', rating))@(new string('☆', 5 - rating)) & up
                </label>
            </div>
        }
    </div>

    <!-- Actions -->
    <div class="filter-actions">
        <button @onclick="ClearFilters" class="btn btn-outline-secondary">
            Clear All
        </button>
        <button @onclick="ApplyFilters" class="btn btn-primary">
            Apply Filters
        </button>
    </div>
</div>

@code {
    [Parameter] public FilterState Filters { get; set; } = new();
    [Parameter] public EventCallback<FilterState> OnFiltersChanged { get; set; }

    private List<CategoryOption> Categories { get; set; } = new();
    private List<DurationOption> DurationOptions { get; set; } = new();

    protected override async Task OnInitializedAsync()
    {
        var options = await SearchService.GetFilterOptionsAsync();
        Categories = options.Categories;
        DurationOptions = options.DurationOptions;
    }

    private async Task ApplyFilters()
    {
        await OnFiltersChanged.InvokeAsync(Filters);
        UpdateUrl();
    }

    private void UpdateUrl()
    {
        var queryString = Filters.ToQueryString();
        Navigation.NavigateTo($"/tours?{queryString}", forceLoad: false);
    }

    private async Task ClearFilters()
    {
        Filters = new FilterState();
        await ApplyFilters();
    }
}
```

### 9.2 Search Results Component

```csharp
@* TourSearchResults.razor *@

<div class="search-results">
    <!-- Results Header -->
    <div class="results-header">
        <div class="results-count">
            Showing @((Pagination.CurrentPage - 1) * Pagination.PageSize + 1)-@Math.Min(Pagination.CurrentPage * Pagination.PageSize, Pagination.TotalItems)
            of @Pagination.TotalItems tours
        </div>

        <div class="results-controls">
            <select @bind="SortBy" @bind:after="OnSortChanged" class="form-select">
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="popularity">Most Popular</option>
                <option value="newest">Newest</option>
            </select>

            <div class="view-toggle">
                <button @onclick="@(() => ViewMode = "grid")"
                        class="@(ViewMode == "grid" ? "active" : "")">
                    <i class="bi bi-grid-3x3-gap"></i>
                </button>
                <button @onclick="@(() => ViewMode = "list")"
                        class="@(ViewMode == "list" ? "active" : "")">
                    <i class="bi bi-list"></i>
                </button>
            </div>
        </div>
    </div>

    <!-- Applied Filters -->
    @if (AppliedFilters.Any())
    {
        <div class="applied-filters">
            @foreach (var filter in AppliedFilters)
            {
                <span class="filter-tag">
                    @filter.Label
                    <button @onclick="@(() => RemoveFilter(filter))">×</button>
                </span>
            }
            <button @onclick="ClearAllFilters" class="clear-all">Clear All</button>
        </div>
    }

    <!-- Results Grid/List -->
    @if (IsLoading)
    {
        <div class="loading-spinner">
            <div class="spinner-border text-primary"></div>
            <p>Searching tours...</p>
        </div>
    }
    else if (!Tours.Any())
    {
        <div class="no-results">
            <i class="bi bi-search"></i>
            <h3>No tours found</h3>
            <p>Try adjusting your filters or search terms</p>
            <button @onclick="ClearAllFilters" class="btn btn-primary">
                Clear Filters
            </button>
        </div>
    }
    else
    {
        <div class="tour-@ViewMode">
            @foreach (var tour in Tours)
            {
                <TourCard Tour="tour" ViewMode="@ViewMode" />
            }
        </div>

        <!-- Pagination -->
        <Pagination
            CurrentPage="Pagination.CurrentPage"
            TotalPages="Pagination.TotalPages"
            OnPageChanged="OnPageChanged" />
    }
</div>
```

---

## 10. Admin Panel Search

### 10.1 Admin Tour Search

```
┌─────────────────────────────────────────────────────────────────────┐
│                      ADMIN - TOUR MANAGEMENT                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │ 🔍 Search tours...              [Category ▼] [Status ▼] [Search]││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │ ID   │ Tour Name       │ Category │ Price  │ Status │ Actions  ││
│  ├──────┼─────────────────┼──────────┼────────┼────────┼──────────┤│
│  │ 1    │ Paris Walking   │ Tours    │ $99    │ Active │ ✏️ 🗑️    ││
│  │ 2    │ Wine Tasting    │ Food     │ $149   │ Active │ ✏️ 🗑️    ││
│  │ 3    │ Museum Tour     │ Cultural │ $79    │ Draft  │ ✏️ 🗑️    ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  Showing 1-10 of 45 tours            [← 1 2 3 4 5 →]                │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.2 Admin Booking Search

```
┌─────────────────────────────────────────────────────────────────────┐
│                     ADMIN - BOOKING MANAGEMENT                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │ 🔍 Search by reference, customer name, email...                 ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  Filters:                                                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────────┐│
│  │ Status    ▼  │ │ Tour      ▼  │ │ Date From   │ │ Date To     ││
│  │ [All______]  │ │ [All______]  │ │ [__________]│ │ [__________]││
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────────┘│
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │ Ref        │ Customer    │ Tour       │ Date    │ Status      ││
│  ├────────────┼─────────────┼────────────┼─────────┼─────────────┤│
│  │ TRV-001234 │ John Doe    │ Paris Walk │ Mar 15  │ ● Confirmed ││
│  │ TRV-001233 │ Jane Smith  │ Wine Tour  │ Mar 16  │ ○ Pending   ││
│  │ TRV-001232 │ Bob Wilson  │ Museum     │ Mar 17  │ ● Confirmed ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  [Export CSV]  [Export PDF]           [← 1 2 3 4 5 →]               │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### 10.3 Admin Customer Search

```
GET /api/admin/customers/search

Parameters:
- q: Search query (name, email, phone)
- status: active, inactive, all
- hasBookings: true, false, all
- sortBy: name, email, totalBookings, lastBooking
- page, pageSize
```

---

## 11. Performance Optimization

### 11.1 Caching Strategy

```csharp
public class CachedSearchService : ITourSearchService
{
    private readonly ITourSearchService _innerService;
    private readonly IDistributedCache _cache;

    public async Task<SearchResponse> SearchAsync(SearchRequest request)
    {
        // Generate cache key from request
        var cacheKey = GenerateCacheKey(request);

        // Try to get from cache
        var cached = await _cache.GetStringAsync(cacheKey);
        if (cached != null)
        {
            return JsonSerializer.Deserialize<SearchResponse>(cached);
        }

        // Execute search
        var result = await _innerService.SearchAsync(request);

        // Cache for 5 minutes
        await _cache.SetStringAsync(
            cacheKey,
            JsonSerializer.Serialize(result),
            new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
            });

        return result;
    }

    private string GenerateCacheKey(SearchRequest request)
    {
        return $"search:{request.GetHashCode()}";
    }
}
```

### 11.2 Database Indexes

```sql
-- Indexes for search performance
CREATE INDEX IX_Tours_Search ON Tours (IsActive, CategoryId, LocationId, BasePrice, AverageRating);
CREATE INDEX IX_Tours_Featured ON Tours (IsFeatured, IsActive) INCLUDE (Title, BasePrice);
CREATE INDEX IX_TourSchedules_Availability ON TourSchedules (TourId, Date, Status) INCLUDE (TotalCapacity, BookedCapacity);

-- Full-text index
CREATE FULLTEXT INDEX ON Tours (Title, ShortDescription, FullDescription)
    KEY INDEX PK_Tours ON TourSearchCatalog;
```

### 11.3 Response Compression

```csharp
// Program.cs
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

builder.Services.Configure<BrotliCompressionProviderOptions>(options =>
{
    options.Level = CompressionLevel.Fastest;
});
```

---

## 12. Mobile Responsive Filters

### 12.1 Mobile Filter Drawer

```
┌─────────────────────────────┐
│  MOBILE VIEW                │
├─────────────────────────────┤
│                             │
│  ┌─────────────────────────┐│
│  │ 🔍 Search tours...      ││
│  └─────────────────────────┘│
│                             │
│  ┌───────────┐ ┌───────────┐│
│  │ 🎚️ Filter │ │ ↕️ Sort   ││
│  │   (5)     │ │           ││
│  └───────────┘ └───────────┘│
│                             │
│  [Tour Cards...]            │
│                             │
└─────────────────────────────┘

Filter Button Click → Opens Bottom Sheet:

┌─────────────────────────────┐
│ ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ │ ← Drag handle
│                             │
│  Filters              [✕]   │
│                             │
│  Categories                 │
│  ┌─────────────────────────┐│
│  │ ☑ Tours  ☐ Events      ││
│  │ ☐ Activities           ││
│  └─────────────────────────┘│
│                             │
│  Price Range               │
│  $0 ════════●════════ $500 │
│                             │
│  [More Filters ▼]          │
│                             │
│  ┌─────────────────────────┐│
│  │     Apply Filters       ││
│  └─────────────────────────┘│
│                             │
└─────────────────────────────┘
```

---

## 13. Summary

### Search Features Matrix

| Feature | Home Page | Tour Listing | Admin |
|---------|-----------|--------------|-------|
| Text Search | ✅ | ✅ | ✅ |
| Autocomplete | ✅ | ✅ | ❌ |
| Category Filter | ❌ | ✅ | ✅ |
| Price Filter | ❌ | ✅ | ❌ |
| Date Filter | ✅ | ✅ | ✅ |
| Duration Filter | ❌ | ✅ | ❌ |
| Rating Filter | ❌ | ✅ | ❌ |
| Location Filter | ✅ | ✅ | ✅ |
| Sorting | ❌ | ✅ | ✅ |
| Pagination | ❌ | ✅ | ✅ |
| URL State | ❌ | ✅ | ✅ |
| Faceted Results | ❌ | ✅ | ❌ |

### API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/tours/search` | GET | Search tours with filters |
| `/api/tours/autocomplete` | GET | Search suggestions |
| `/api/tours/filter-options` | GET | Get filter options |
| `/api/admin/tours/search` | GET | Admin tour search |
| `/api/admin/bookings/search` | GET | Admin booking search |
| `/api/admin/customers/search` | GET | Admin customer search |
