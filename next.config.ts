import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    '@blocksuite/store', 
    '@blocksuite/blocks', 
    '@blocksuite/global',
    '@blocksuite/presets',
    '@blocksuite/inline',
    '@toeverything/theme',
    '@blocksuite/affine-components',
    '@blocksuite/icons',
    'yjs',
    'lit',
    'lit-html'
  ],
  webpack: (config) => {
    // This tells Webpack to resolve .js imports to .ts files internally for BlockSuite
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs']
    };
    return config;
  }
};

export default nextConfig;
