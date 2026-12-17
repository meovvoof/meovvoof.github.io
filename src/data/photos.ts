import type { ImageMetadata } from 'astro';
import cat001 from '../assets/photos/cat-001.jpg';
import cat002 from '../assets/photos/cat-002.jpg';
import cat003 from '../assets/photos/cat-003.jpg';
import cat004 from '../assets/photos/cat-004.jpg';
import cat005 from '../assets/photos/cat-005.jpg';
import cat006 from '../assets/photos/cat-006.jpg';
import cat007 from '../assets/photos/cat-007.jpg';
import cat008 from '../assets/photos/cat-008.jpg';
import cat009 from '../assets/photos/cat-009.jpg';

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
		id: 'cat-001',
		src: cat001,
		caption: '你除了弄自己一身口水还能干什么',
		date: '2026.09',
		location: '西安',
		featured: true,
	},
	{
		id: 'cat-002',
		src: cat002,
		caption: '丑丑的萌萌的...',
		date: '2024.10',
		location: '西安',
		featured: true,
	},
	{
		id: 'cat-003',
		src: cat003,
		caption: '练习瑜伽中XD',
		date: '2024.10',
		location: '西安',
	},
	{
		id: 'cat-004',
		src: cat004,
		caption: '脸比地球圆哦',
		date: '2024.12',
		location: '西安',
		featured: true,
	},
	{
		id: 'cat-005',
		src: cat005,
		caption: '鼻子受伤了...破碎感',
		date: '2025.01',
		location: '西安',
	},
	{
		id: 'cat-006',
		src: cat006,
		caption: '单手运球',
		date: '2025.02',
		location: '西安',
	},
	{
		id: 'cat-007',
		src: cat007,
		caption: '这张也是非常的萌好吧',
		date: '2026.09',
		location: '西安',
	},
	{
		id: 'cat-008',
		src: cat008,
		caption: '你继续剥柚子吧，我一点也不苦、不累',
		date: '2026.09',
		location: '西安',
	},
	{
		id: 'cat-009',
		src: cat009,
		caption: '此乃何物啊？是大肥猪吗喵',
		date: '2026.12',
		location: '西安',
	},
];
