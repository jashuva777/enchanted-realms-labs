import one from '@/assets/uploaded-modules/module-1-introduction-to-data-science.pdf.asset.json';
import two from '@/assets/uploaded-modules/module-2-data-collection-preprocessing.pdf.asset.json';
import three from '@/assets/uploaded-modules/module-3-exploratory-data-analysis-visualization.pdf.asset.json';
import four from '@/assets/uploaded-modules/module-4-statistics-machine-learning.pdf.asset.json';
import five from '@/assets/uploaded-modules/module-5-advanced-data-science-applications.pdf.asset.json';

export const uploadedModules = [
  { number: 1, title: 'Introduction to Data Science', pages: 157, asset: one },
  { number: 2, title: 'Data Collection & Preprocessing', pages: 71, asset: two },
  { number: 3, title: 'Exploratory Data Analysis & Visualization', pages: 122, asset: three },
  { number: 4, title: 'Statistics & Machine Learning', pages: 89, asset: four },
  { number: 5, title: 'Advanced Data Science & Applications', pages: 12, asset: five },
];
export type UploadedModule = typeof uploadedModules[number];