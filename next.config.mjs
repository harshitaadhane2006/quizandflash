/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf2json and mammoth use Node.js APIs (fs, Buffer, etc.)
  // so they must NOT be bundled by webpack — run natively on the server
  serverExternalPackages: ['pdf2json', 'mammoth'],
};

export default nextConfig;
