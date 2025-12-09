# Cap Table Viewer

A React-based visualization and management tool for startup capitalization
tables. Track ownership, option grants, preferred stock, and maintain founder
majority compliance.

## Features

- **Dashboard** - Overview of ownership distribution and capital raised
- **Admin Panel** - Add/edit investors, option grants, and funding rounds
- **Dilution Calculator** - Model future funding scenarios
- **Ownership Tracking** - Monitor founder majority compliance
- **PDF Export** - Generate professional cap table reports
- **Fully Configurable** - White-label for any company via environment variables

## Obligatory Screenshots

![Dashboard](dashboard.png)

## Quick Start

```bash
# Clone and install
git clone https://github.com/claytondukes/captable.git
cd captable
npm install

# Configure for your company
cp .env.example .env
# Edit .env with your company details

# Start development server
npm run dev
```

Open <http://localhost:5173>

## Configuration

Copy `.env.example` to `.env` and customize:

```bash
# Company Branding
VITE_COMPANY_NAME=Your Company Name
VITE_COMPANY_TAGLINE=Capitalization Table
VITE_LOGO_PATH=/logo.png
VITE_FAVICON_PATH=/favicon.ico

# Cap Table Configuration
VITE_TOTAL_OPTION_POOL=10000000
VITE_EXPECTED_TOTAL_SHARES=10000000
VITE_CURRENT_VALUATION=1000000
VITE_PRICE_PER_SHARE=0.10
VITE_FOUNDER_PRICE_PER_SHARE=0.001

# Primary Owner (for majority tracking)
VITE_PRIMARY_OWNER_NAME=Founder Name
VITE_PRIMARY_OWNER_MIN_OWNERSHIP=51
```

### Static Assets

Place your logo and favicon in the `public/` directory:

```text
public/
├── logo.png        # Your company logo (referenced by VITE_LOGO_PATH)
├── favicon.ico     # Your favicon (referenced by VITE_FAVICON_PATH)
```

Paths in the env file are relative to the `public/` folder, so `/logo.png`
refers to `public/logo.png`.

## Data Files

- `src/data/captable.json` - Main data source (edit via Admin panel)

## Admin Panel

Click the **Admin** button to:

- Add/remove common stockholders
- Add/remove preferred stock investors
- Record option grants
- Import/export JSON data

Changes are saved by downloading an updated `captable.json` file.

## Tech Stack

- React 19 + Vite 7
- Tailwind CSS 4
- Recharts (charts)
- Lucide React (icons)
- jsPDF (PDF export)

## Contributing

Contributions are welcome! Feel free to fork this repo and submit pull requests.

That said, this is a side project and I don't have a lot of time to maintain it.
I built it for my own needs and thought it might be useful for other founders,
so I'm sharing it as-is. If you find bugs or want new features, PRs are the
best way to get them addressed.

## License

MIT
