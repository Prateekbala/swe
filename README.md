# Water Quality Monitoring System

A comprehensive real-time water quality monitoring dashboard built with Next.js 15, featuring advanced analytics, predictive insights, and secure authentication.

## Overview

This application provides a professional-grade water quality monitoring solution that tracks essential water parameters, calculates Water Quality Index (WQI), generates alerts for anomalies, and predicts future trends. Perfect for environmental monitoring, water treatment facilities, and research applications.

## Key Features

### 🌊 Real-Time Monitoring
- **Core Parameters**: pH, Dissolved Oxygen (DO), Turbidity, Temperature, Total Dissolved Solids (TDS)
- **Extended Analysis**: BOD, COD, Nitrates, Chlorides, Hardness, Alkalinity, Electrical Conductivity
- **Biological Indicators**: Total Coliform and Fecal Coliform counts
- Live sensor data with auto-refresh every 30 seconds

### 📊 Water Quality Index (WQI)
- Automated WQI calculation based on Indian water quality standards (IS 10500)
- Color-coded classification system:
  - **Excellent** (0-25): Safe for drinking
  - **Good** (26-50): Acceptable quality
  - **Poor** (51-75): Treatment recommended
  - **Very Poor** (76-100): Unsuitable for drinking
  - **Unsuitable** (>100): Requires immediate action

### 🚨 Intelligent Alert System
- Real-time alerts for parameter threshold violations
- Severity levels: Critical, Warning, and Info
- Automated detection of water quality anomalies
- Parameter-specific threshold monitoring

### 📈 Predictive Analytics
- 24-hour water quality predictions
- Trend analysis (improving, stable, declining)
- Confidence scores for predictions
- Historical data visualization with interactive charts

### 🔐 Secure Authentication
- Google OAuth integration via Clerk
- Protected routes with middleware
- User profile management
- Role-based access control ready

### 🎨 Modern User Interface
- Responsive design for all devices
- Real-time data visualization with Recharts
- Gradient backgrounds and smooth animations
- Accessible and intuitive navigation

## Quick Start

### Prerequisites
- Node.js 20+ and npm
- PostgreSQL database (or compatible)
- Clerk account for authentication

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd swe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file with the following:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/water_quality"
   
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
   CLERK_SECRET_KEY=your_secret_key
   ```

4. **Initialize the database**
   ```bash
   # Run database migrations
   npx prisma migrate dev
   
   # Seed with sample data (optional)
   npx prisma db seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Running Tests

The project includes comprehensive unit and integration tests:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Coverage
- ✅ Water quality calculations (WQI, alerts, predictions)
- ✅ Component rendering (MetricCard, WQIGauge, AlertsPanel)
- ✅ API endpoints (dashboard data fetching)
- ✅ Integration workflows (end-to-end scenarios)

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── dashboard/          # Dashboard data API
│   │   └── water-quality/      # Water quality data API
│   ├── dashboard/              # Main dashboard page
│   ├── login/                  # Authentication pages
│   └── user-profile/           # User management
├── components/
│   ├── AlertsPanel.tsx         # Alert display component
│   ├── HistoricalChart.tsx     # Data visualization
│   ├── MetricCard.tsx          # Parameter display cards
│   ├── PredictionPanel.tsx     # Prediction display
│   └── WQIGauge.tsx           # WQI gauge component
├── lib/
│   └── waterQualityCalculations.ts  # Core calculation logic
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Sample data seeder
├── __tests__/                  # Test suite
│   ├── api/                    # API tests
│   ├── components/             # Component tests
│   ├── integration/            # Integration tests
│   └── lib/                    # Logic tests
└── middleware.ts               # Route protection
```

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Authentication**: Clerk
- **Database**: Prisma ORM with PostgreSQL
- **UI Components**: Radix UI primitives
- **Styling**: Tailwind CSS 4
- **Charts**: Recharts & Chart.js
- **Icons**: Lucide React
- **Testing**: Jest & React Testing Library

## Water Quality Parameters

### Core Parameters (Required)
| Parameter | Unit | Optimal Range | Critical Threshold |
|-----------|------|---------------|-------------------|
| pH | - | 6.5 - 8.5 | < 6.0 or > 9.0 |
| Dissolved Oxygen | mg/L | > 6 | < 3 |
| Turbidity | NTU | < 5 | > 25 |
| Temperature | °C | 20 - 30 | < 10 or > 40 |
| TDS | mg/L | < 300 | > 900 |

### Extended Parameters (Optional)
- **BOD** (Biochemical Oxygen Demand): < 5 mg/L
- **COD** (Chemical Oxygen Demand): < 10 mg/L
- **Nitrates**: < 45 mg/L
- **Chlorides**: < 250 mg/L
- **Hardness**: < 300 mg/L
- **Alkalinity**: 50-150 mg/L
- **Electrical Conductivity**: < 750 µS/cm
- **Total Coliform**: < 50 MPN/100ml
- **Fecal Coliform**: 0 MPN/100ml

## API Endpoints

### GET /api/dashboard
Returns the latest water quality reading and historical data (last 50 readings).

**Response:**
```json
{
  "success": true,
  "data": {
    "latest": { /* latest reading */ },
    "historical": [ /* array of readings */ ]
  }
}
```

### GET /api/water-quality
Fetches all water quality readings with optional filtering.

## Authentication Setup

1. Create a [Clerk account](https://dashboard.clerk.com/)
2. Create a new application
3. Enable Google OAuth provider
4. Copy API keys to `.env.local`
5. Configure redirect URLs:
   - Sign-in: `/login`
   - After sign-in: `/dashboard`
   - User profile: `/user-profile`

## Database Schema

The application uses Prisma with the following main model:

```prisma
model WaterQuality {
  id              Int       @id @default(autoincrement())
  location        String
  ph              Float
  turbidity       Float
  tds             Float
  temperature     Float
  do              Float
  bod             Float?
  cod             Float?
  nitrates        Float?
  chlorides       Float?
  hardness        Float?
  alkalinity      Float?
  ec              Float?
  totalColiform   Int?
  fecalColiform   Int?
  wqi             Float?
  createdAt       DateTime  @default(now())
}
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

Built with ❤️ using Next.js and modern web technologies
