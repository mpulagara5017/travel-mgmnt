# TourVista - Tour & Event Management Frontend

A modern React.js + Tailwind CSS landing page for the Tour & Event Management platform.

## Tech Stack

- **React** 18.2 - UI Library
- **Vite** 5.0 - Build Tool
- **Tailwind CSS** 3.4 - Styling
- **Lucide React** - Icons
- **date-fns** - Date utilities

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit:
```
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── home/
│   │   │   ├── HeroBanner.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── PopularCategories.jsx
│   │   │   ├── FeaturedTours.jsx
│   │   │   ├── WhyChooseUs.jsx
│   │   │   ├── Testimonials.jsx
│   │   │   └── Newsletter.jsx
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   └── Footer.jsx
│   │   ├── tours/
│   │   │   └── TourCard.jsx
│   │   └── index.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## Components

### Layout Components
- **Header** - Responsive navigation with dropdown menus
- **Footer** - Site footer with links and social icons

### Home Page Components
- **HeroBanner** - Hero section with image carousel and search
- **SearchBar** - Quick search with destination, date, guests
- **PopularCategories** - Category grid with images
- **FeaturedTours** - Featured tour cards grid
- **WhyChooseUs** - Value propositions and statistics
- **Testimonials** - Customer reviews carousel
- **Newsletter** - Email subscription form

### Tour Components
- **TourCard** - Reusable tour card with image, rating, price

## Styling

The project uses Tailwind CSS with custom configuration:

### Custom Colors
- `primary` - Blue shades (primary brand color)
- `secondary` - Slate/gray shades

### Custom Utilities
- `.btn` - Base button styles
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.card` - Card container
- `.input` - Form input
- `.section-title` - Section heading
- `.container-custom` - Centered container

## Customization

### Changing Colors
Edit `tailwind.config.js` to modify the color palette:

```js
theme: {
  extend: {
    colors: {
      primary: {
        600: '#2563eb', // Change this
      }
    }
  }
}
```

### Adding New Components
1. Create component in appropriate folder
2. Export from `components/index.js`
3. Import and use in App or pages

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` directory, ready for deployment.

## Browser Support

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)

## License

Private - Tour & Event Management MVP
