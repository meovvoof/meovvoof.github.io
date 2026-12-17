import type { ImageMetadata } from 'astro';
import photo01 from '../assets/photos/photo-01.jpg';
import photo02 from '../assets/photos/photo-02.jpg';
import photo03 from '../assets/photos/photo-03.jpg';
import photo04 from '../assets/photos/photo-04.jpg';
import photo05 from '../assets/photos/photo-05.jpg';
import photo06 from '../assets/photos/photo-06.jpg';

export interface Photo {
	id: string;
	src: ImageMetadata;
	caption: string;
	date: string; // YYYY.MM
	location: string;
	featured?: boolean;
}

// Add your own photos under src/assets/photos/ and register them below.
export const PHOTOS: Photo[] = [
	{
		id: 'twilight-clouds',
		src: photo01,
		caption: '湖畔黄昏，云层翻涌',
		date: '2026.10',
		location: '湖滨路',
		featured: true,
	},
	{
		id: 'courtyard-branches',
		src: photo02,
		caption: '白墙青瓦间的斜枝新绿',
		date: '2026.10',
		location: '老街院落',
		featured: true,
	},
	{
		id: 'misty-ducks',
		src: photo03,
		caption: '薄雾湖面上的几只水鸭',
		date: '2026.06',
		location: '西湖北里湖',
	},
	{
		id: 'amber-sunset',
		src: photo04,
		caption: '长堤尽头落进橘色晚霞里',
		date: '2026.06',
		location: '栈桥',
		featured: true,
	},
	{
		id: 'reed-reflections',
		src: photo05,
		caption: '晚风吹散金色的芦苇与波光',
		date: '2026.03',
		location: '湿地公园',
	},
	{
		id: 'cedar-canopy',
		src: photo06,
		caption: '抬头看林间水杉与晨雾',
		date: '2025.11',
		location: '森林步道',
	},
];
