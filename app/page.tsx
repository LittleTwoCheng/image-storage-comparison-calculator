'use client'

import { useState, useMemo } from 'react'

interface CalculationResult {
  storage: number
  transformation: number
  egress: number
  total: number
}

export default function Home() {
  const [numImages, setNumImages] = useState<number>(10000)
  const [avgImageSizeMB, setAvgImageSizeMB] = useState<number>(2)
  const [avgVariantsPerImage, setAvgVariantsPerImage] = useState<number>(3)
  const [avgVisitsPerImage, setAvgVisitsPerImage] = useState<number>(100)
  const [usdToHkd, setUsdToHkd] = useState<number>(7.8)

  // Calculate Cloudflare R2 + Cloudflare Image
  const calculateOptionA = useMemo((): CalculationResult => {
    const totalStorageGB = (numImages * avgImageSizeMB) / 1000
    const storageCost = totalStorageGB > 10 
      ? (totalStorageGB - 10) * 0.015 
      : 0

    const totalUniqueTransformations = numImages * avgVariantsPerImage
    const transformationCost = totalUniqueTransformations > 5000
      ? ((totalUniqueTransformations - 5000) / 1000) * 0.50
      : 0

    const egressCost = 0 // Free

    return {
      storage: storageCost,
      transformation: transformationCost,
      egress: egressCost,
      total: storageCost + transformationCost + egressCost,
    }
  }, [numImages, avgImageSizeMB, avgVariantsPerImage])

  // Calculate Cloudflare Image (storage + transformation)
  const calculateOptionB = useMemo((): CalculationResult => {
    const storageCost = (numImages / 100000) * 5
    const transformationCost = 0 // Free
    const totalVisits = numImages * avgVisitsPerImage
    const egressCost = (totalVisits / 100000) * 1

    return {
      storage: storageCost,
      transformation: transformationCost,
      egress: egressCost,
      total: storageCost + transformationCost + egressCost,
    }
  }, [numImages, avgVisitsPerImage])

  // Calculate Supabase Storage (Pro Plan)
  const calculateOptionC = useMemo((): CalculationResult => {
    const totalStorageGB = (numImages * avgImageSizeMB) / 1000
    const storageCost = totalStorageGB > 100
      ? (totalStorageGB - 100) * 0.021
      : 0

    // Origin images: regardless of how many transformations, each image counts as 1
    const originImages = numImages
    const transformationCost = originImages > 100
      ? ((originImages - 100) / 1000) * 5
      : 0

    const egressCost = 0 // Free

    return {
      storage: storageCost,
      transformation: transformationCost,
      egress: egressCost,
      total: storageCost + transformationCost + egressCost,
    }
  }, [numImages, avgImageSizeMB])

  const results = [
    {
      name: 'Cloudflare R2 + Cloudflare Image',
      description: 'R2 for storage + Cloudflare Image for transformation',
      calculation: calculateOptionA,
    },
    {
      name: 'Cloudflare Image',
      description: 'Storage + transformation in one service',
      calculation: calculateOptionB,
    },
    {
      name: 'Supabase Storage (Pro Plan)',
      description: 'Storage with built-in image transformation',
      calculation: calculateOptionC,
    },
  ]

  const formatCurrency = (amount: number, currency: 'USD' | 'HKD') => {
    const value = currency === 'USD' ? amount : amount * usdToHkd
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  // Helper function to get calculation explanations
  const getCalculationExplanation = (optionIndex: number, type: 'storage' | 'transformation' | 'egress') => {
    const totalStorageGB = (numImages * avgImageSizeMB) / 1000
    const totalUniqueTransformations = numImages * avgVariantsPerImage
    const totalVisits = numImages * avgVisitsPerImage

    if (optionIndex === 0) {
      // Option A: Cloudflare R2 + Cloudflare Image
      if (type === 'storage') {
        if (totalStorageGB <= 10) {
          return `Total Storage: ${totalStorageGB.toFixed(2)} GB\nFirst 10 GB free\nCost: $0.00`
        } else {
          const billableGB = totalStorageGB - 10
          return `Total Storage: ${totalStorageGB.toFixed(2)} GB\nFirst 10 GB free\nBillable: ${billableGB.toFixed(2)} GB × $0.015/GB = $${(billableGB * 0.015).toFixed(2)}`
        }
      } else if (type === 'transformation') {
        if (totalUniqueTransformations <= 5000) {
          return `Total Transformations: ${totalUniqueTransformations.toLocaleString()}\nFirst 5,000 free\nCost: $0.00`
        } else {
          const billableTransformations = totalUniqueTransformations - 5000
          const billableUnits = billableTransformations / 1000
          return `Total Transformations: ${totalUniqueTransformations.toLocaleString()}\nFirst 5,000 free\nBillable: ${billableTransformations.toLocaleString()} (${billableUnits.toFixed(2)} × 1,000) × $0.50/1,000 = $${(billableUnits * 0.50).toFixed(2)}`
        }
      } else {
        return 'Egress: Free (no charge)'
      }
    } else if (optionIndex === 1) {
      // Option B: Cloudflare Image
      if (type === 'storage') {
        const units = numImages / 100000
        return `Total Images: ${numImages.toLocaleString()}\n${units.toFixed(4)} × 100,000 images × $5/100,000 = $${(units * 5).toFixed(2)}`
      } else if (type === 'transformation') {
        return 'Transformation: Free (no charge)'
      } else {
        const units = totalVisits / 100000
        return `Total Visits: ${totalVisits.toLocaleString()}\n${units.toFixed(4)} × 100,000 visits × $1/100,000 = $${(units * 1).toFixed(2)}`
      }
    } else {
      // Option C: Supabase Storage (Pro Plan)
      if (type === 'storage') {
        if (totalStorageGB <= 100) {
          return `Total Storage: ${totalStorageGB.toFixed(2)} GB\nFirst 100 GB free\nCost: $0.00`
        } else {
          const billableGB = totalStorageGB - 100
          return `Total Storage: ${totalStorageGB.toFixed(2)} GB\nFirst 100 GB free\nBillable: ${billableGB.toFixed(2)} GB × $0.021/GB = $${(billableGB * 0.021).toFixed(2)}`
        }
      } else if (type === 'transformation') {
        const originImages = numImages
        if (originImages <= 100) {
          return `Origin Images: ${originImages.toLocaleString()}\nFirst 100 origin images free\nCost: $0.00`
        } else {
          const billableOriginImages = originImages - 100
          const billableUnits = billableOriginImages / 1000
          return `Origin Images: ${originImages.toLocaleString()}\nFirst 100 free\nBillable: ${billableOriginImages.toLocaleString()} (${billableUnits.toFixed(2)} × 1,000) × $5/1,000 = $${(billableUnits * 5).toFixed(2)}`
        }
      } else {
        return 'Egress: Free (no charge)'
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Image Storage Cost Calculator
          </h1>
          <p className="text-lg text-gray-600">
            Compare monthly costs for different cloud image storage solutions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Usage Parameters
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label htmlFor="numImages" className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Images Stored
                  </label>
                  <input
                    id="numImages"
                    type="number"
                    min="0"
                    value={numImages}
                    onChange={(e) => setNumImages(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="avgImageSize" className="block text-sm font-medium text-gray-700 mb-2">
                    Average Image Size (MB)
                  </label>
                  <input
                    id="avgImageSize"
                    type="number"
                    min="0"
                    step="0.1"
                    value={avgImageSizeMB}
                    onChange={(e) => setAvgImageSizeMB(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {(() => {
                    const totalSizeMB = numImages * avgImageSizeMB
                    const totalSizeGB = totalSizeMB / 1000
                    return (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Total Size: </span>
                        {totalSizeMB >= 1000 ? (
                          <span>{totalSizeGB.toFixed(2)} GB</span>
                        ) : (
                          <span>{totalSizeMB.toFixed(2)} MB</span>
                        )}
                      </div>
                    )
                  })()}
                </div>

                <div>
                  <label htmlFor="avgVariants" className="block text-sm font-medium text-gray-700 mb-2">
                    Average Variants per Image per Month
                  </label>
                  <input
                    id="avgVariants"
                    type="number"
                    min="0"
                    step="0.1"
                    value={avgVariantsPerImage}
                    onChange={(e) => setAvgVariantsPerImage(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {(() => {
                    const totalTransformations = numImages * avgVariantsPerImage
                    return (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Total Transformations: </span>
                        <span>{totalTransformations.toLocaleString()}</span>
                      </div>
                    )
                  })()}
                </div>

                <div>
                  <label htmlFor="avgVisits" className="block text-sm font-medium text-gray-700 mb-2">
                    Average Internet Visits per Image
                  </label>
                  <input
                    id="avgVisits"
                    type="number"
                    min="0"
                    value={avgVisitsPerImage}
                    onChange={(e) => setAvgVisitsPerImage(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {(() => {
                    const totalVisits = numImages * avgVisitsPerImage
                    return (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Total Visits: </span>
                        <span>{totalVisits.toLocaleString()}</span>
                      </div>
                    )
                  })()}
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <label htmlFor="usdToHkd" className="block text-sm font-medium text-gray-700 mb-2">
                    USD to HKD Conversion Rate
                  </label>
                  <input
                    id="usdToHkd"
                    type="number"
                    min="0"
                    step="0.01"
                    value={usdToHkd}
                    onChange={(e) => setUsdToHkd(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.map((result, index) => {
                const isCheapest = result.calculation.total === Math.min(...results.map(r => r.calculation.total))
                return (
                  <div
                    key={index}
                    className={`bg-white rounded-lg shadow-lg p-6 ${
                      isCheapest ? 'ring-2 ring-green-500 ring-offset-2' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {result.name}
                      </h3>
                      {isCheapest && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                          Best Value
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-4">
                      {result.description}
                    </p>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 group relative cursor-help inline-block">
                          Storage:
                          <span className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-pre-line z-10 w-72 text-left">
                            {getCalculationExplanation(index, 'storage')}
                            <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-900"></span>
                          </span>
                        </span>
                        <span className="font-medium">{formatCurrency(result.calculation.storage, 'USD')}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 group relative cursor-help inline-block">
                          Transformation:
                          <span className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-pre-line z-10 w-72 text-left">
                            {getCalculationExplanation(index, 'transformation')}
                            <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-900"></span>
                          </span>
                        </span>
                        <span className="font-medium">{formatCurrency(result.calculation.transformation, 'USD')}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 group relative cursor-help inline-block">
                          Egress:
                          <span className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-pre-line z-10 w-72 text-left">
                            {getCalculationExplanation(index, 'egress')}
                            <span className="absolute top-full left-4 border-4 border-transparent border-t-gray-900"></span>
                          </span>
                        </span>
                        <span className="font-medium">{formatCurrency(result.calculation.egress, 'USD')}</span>
                      </div>
                      <div className="border-t border-gray-200 pt-3 mt-3">
                        <div className="flex justify-between">
                          <span className="text-base font-semibold text-gray-800">Total (USD):</span>
                          <span className="text-lg font-bold text-blue-600">
                            {formatCurrency(result.calculation.total, 'USD')}
                          </span>
                        </div>
                        <div className="flex justify-between mt-2">
                          <span className="text-base font-semibold text-gray-800">Total (HKD):</span>
                          <span className="text-lg font-bold text-blue-600">
                            {formatCurrency(result.calculation.total, 'HKD')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pricing Details */}
            <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Pricing Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Option A: Cloudflare R2 + Image</h4>
                  <ul className="space-y-1 text-gray-600 mb-2">
                    <li>• Storage: First 10GB free, then $0.015/GB</li>
                    <li>• Transformation: First 5,000 free, then $0.50/1,000</li>
                    <li>• Egress: Free</li>
                  </ul>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a href="https://developers.cloudflare.com/r2/pricing/" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800 underline">
                      R2 Pricing
                    </a>
                    <a href="https://developers.cloudflare.com/images/pricing/" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800 underline">
                      Images Pricing
                    </a>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Option B: Cloudflare Image</h4>
                  <ul className="space-y-1 text-gray-600 mb-2">
                    <li>• Storage: $5/100,000 images</li>
                    <li>• Transformation: Free</li>
                    <li>• Egress: $1/100,000 visits</li>
                  </ul>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a href="https://developers.cloudflare.com/images/pricing/" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800 underline">
                      Images Pricing
                    </a>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Option C: Supabase (Pro)</h4>
                  <ul className="space-y-1 text-gray-600 mb-2">
                    <li>• Storage: First 100GB free, then $0.021/GB</li>
                    <li>• Transformation: First 100 origin images free, then $5/1,000</li>
                    <li>• Egress: Free</li>
                  </ul>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <a href="https://supabase.com/docs/guides/storage/pricing" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800 underline">
                      Storage Pricing
                    </a>
                    <a href="https://supabase.com/docs/guides/storage/serving/image-transformations#pricing" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800 underline">
                      Image Transformations
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
