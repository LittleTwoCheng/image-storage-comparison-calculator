# Check this out

https://image-storage-comparison-calculator.surge.sh/

# Image Storage Cost Calculator

A one-page web application to compare monthly costs for different cloud image storage solutions:

- Cloudflare R2 + Cloudflare Image
- Cloudflare Image (storage + transformation)
- Supabase Storage (Pro Plan)

## Features

- Real-time cost calculation as you adjust parameters
- Compare costs in both USD and HKD
- Customizable USD to HKD conversion rate
- Responsive design for all devices
- Static export support for deployment

## Getting Started

### Prerequisites

- Node.js (v22.13.1 as specified in `.nvmrc`)
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

To generate a static export:

```bash
npm run build
```

The static files will be in the `out` directory, ready for deployment to any static hosting service.

## Usage

Adjust the following parameters to see real-time cost calculations:

1. **Number of Images Stored**: Total number of images you expect to store
2. **Average Image Size (MB)**: Average size of each image
3. **Average Variants per Image per Month**: How many image variants/transformations you apply to each image monthly
4. **Average Internet Visits per Image**: How many times each image is accessed from the internet
5. **USD to HKD Conversion Rate**: Exchange rate for HKD display (default: 7.8)

The calculator will automatically compute and display:

- Storage costs
- Image transformation costs
- Egress/bandwidth costs
- Total monthly cost in both USD and HKD

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- TailwindCSS 3
- Static export support

## License

Apache License 2.0
