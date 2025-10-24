import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * BrandColorShowcase Component
 * Displays the HYDRASKRIPT brand color palette
 * Use this component to ensure consistent brand colors across the platform
 */
function BrandColorShowcase() {
  const colors = [
    {
      name: 'Brand Blue',
      hex: '#0000FF',
      tailwind: 'brand-blue',
      usage: 'Primary actions, buttons, links',
      gradient: 'from-brand-blue to-blue-600'
    },
    {
      name: 'Brand Amber',
      hex: '#FFBF00',
      tailwind: 'brand-amber',
      usage: 'Secondary actions, highlights, CTAs',
      gradient: 'from-brand-amber to-yellow-500'
    },
    {
      name: 'Brand Lime',
      hex: '#BEF754',
      tailwind: 'brand-lime',
      usage: 'Success states, positive feedback',
      gradient: 'from-brand-lime to-green-400'
    },
    {
      name: 'Brand Magenta',
      hex: '#FF00FF',
      tailwind: 'brand-magenta',
      usage: 'Creative features, special highlights',
      gradient: 'from-brand-magenta to-purple-600'
    },
    {
      name: 'Brand Cyan',
      hex: '#00FFFF',
      tailwind: 'brand-cyan',
      usage: 'Information, links, accents',
      gradient: 'from-brand-cyan to-blue-400'
    },
    {
      name: 'Brand Silver',
      hex: '#DCDFD5',
      tailwind: 'brand-silver',
      usage: 'Backgrounds, borders, subtle elements',
      gradient: 'from-brand-silver to-gray-300'
    }
  ];

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-brand-blue via-brand-magenta to-brand-cyan bg-clip-text text-transparent">
            HYDRASKRIPT Brand Colors
          </h1>
          <p className="text-gray-600">
            Official color palette for consistent branding across the platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {colors.map((color) => (
            <Card key={color.hex} className="overflow-hidden">
              <div 
                className={`h-32 bg-gradient-to-br ${color.gradient}`}
              ></div>
              <CardHeader>
                <CardTitle className="text-lg">{color.name}</CardTitle>
                <CardDescription>{color.hex}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-semibold">Tailwind:</span>{' '}
                    <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                      {color.tailwind}
                    </code>
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Usage:</span> {color.usage}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Usage Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Examples</CardTitle>
            <CardDescription>
              See how to use brand colors in your components
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Buttons */}
            <div>
              <h3 className="font-semibold mb-3">Buttons</h3>
              <div className="flex flex-wrap gap-3">
                <button className="bg-brand-blue hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Primary Button
                </button>
                <button className="bg-brand-amber hover:bg-yellow-500 text-gray-900 px-6 py-2 rounded-lg font-medium transition-colors">
                  Secondary Button
                </button>
                <button className="bg-brand-lime hover:bg-green-400 text-gray-900 px-6 py-2 rounded-lg font-medium transition-colors">
                  Success Button
                </button>
                <button className="bg-brand-magenta hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Creative Button
                </button>
              </div>
            </div>

            {/* Gradients */}
            <div>
              <h3 className="font-semibold mb-3">Gradient Backgrounds</h3>
              <div className="space-y-3">
                <div className="bg-gradient-to-r from-brand-blue to-brand-cyan h-16 rounded-lg flex items-center justify-center text-white font-medium">
                  Blue to Cyan Gradient
                </div>
                <div className="bg-gradient-to-r from-brand-magenta to-brand-amber h-16 rounded-lg flex items-center justify-center text-white font-medium">
                  Magenta to Amber Gradient
                </div>
                <div className="bg-gradient-to-r from-brand-lime to-brand-cyan h-16 rounded-lg flex items-center justify-center text-gray-900 font-medium">
                  Lime to Cyan Gradient
                </div>
              </div>
            </div>

            {/* Text Colors */}
            <div>
              <h3 className="font-semibold mb-3">Text Colors</h3>
              <div className="space-y-2">
                <p className="text-brand-blue text-lg font-medium">Brand Blue Text</p>
                <p className="text-brand-amber text-lg font-medium">Brand Amber Text</p>
                <p className="text-brand-lime text-lg font-medium">Brand Lime Text</p>
                <p className="text-brand-magenta text-lg font-medium">Brand Magenta Text</p>
                <p className="text-brand-cyan text-lg font-medium">Brand Cyan Text</p>
              </div>
            </div>

            {/* Gradient Text */}
            <div>
              <h3 className="font-semibold mb-3">Gradient Text</h3>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-brand-blue via-brand-magenta to-brand-cyan bg-clip-text text-transparent">
                HYDRASKRIPT
              </h2>
            </div>
          </CardContent>
        </Card>

        {/* Code Examples */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Code Examples</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-2">Tailwind Classes:</p>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
{`<!-- Background Colors -->
<div className="bg-brand-blue">...</div>
<div className="bg-brand-amber">...</div>

<!-- Text Colors -->
<p className="text-brand-cyan">...</p>

<!-- Gradients -->
<div className="bg-gradient-to-r from-brand-blue to-brand-cyan">...</div>

<!-- Gradient Text -->
<h1 className="bg-gradient-to-r from-brand-magenta to-brand-amber bg-clip-text text-transparent">
  HYDRASKRIPT
</h1>`}
              </pre>
            </div>

            <div>
              <p className="text-sm font-semibold mb-2">JavaScript Import:</p>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
{`import { brandColors } from '../theme/brandColors';

// Use in styled components or inline styles
const buttonStyle = {
  backgroundColor: brandColors.primary.blue,
  color: 'white'
};`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default BrandColorShowcase;

