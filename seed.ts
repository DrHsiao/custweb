import hash from 'bcryptjs';
import db from './src/lib/db.ts';

// 清空舊資料（重新種子時）
try {
    db.prepare('DELETE FROM carousel_items').run();
    console.log('Cleared carousel_items table.');
} catch (e) { console.log('carousel_items table might not need clearing or does not exist yet.'); }

// 待插入的資料
const items = [
    {
        title: '主題一 YouTube',
        summary: '第一個節目 - 停留6秒。',
        type: 'video',
        image: 'http://www.cust.edu.tw/www/about/video/2.mp4',
        duration: 6000,
        order: 1,
        content: null
    },
    {
        title: '主題二 Google Map',
        summary: '第二個節目 - 停留5秒。',
        type: 'iframe',
        image: 'https://picsum.photos/id/1015/2000/1200',
        duration: 5000,
        order: 2,
        content: '<iframe src="https://www.google.com/maps/embed?pb=!4v1758518162939!6m8!1m7!1sr1fy-MAu5m6l10S3as7ERw!2m2!1d25.03772536225877!2d121.6100277329524!3f183.78225249286263!4f-5.846173758934924!5f2.4930901955642546" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>'
    },
    {
        title: '主題三 影片',
        summary: '第三個節目 - 停留5秒。',
        type: 'video',
        image: 'http://www.cust.edu.tw/www/about/video/2017.mp4',
        duration: 5000,
        order: 3,
        content: null
    },
    {
        title: '主題四 Google Map',
        summary: '第四個節目 - 停留8秒。',
        type: 'iframe',
        image: 'https://picsum.photos/id/1016/2000/1200',
        duration: 8000,
        order: 4,
        content: '<iframe src="https://www.google.com/maps/embed?pb=!4v1758517736577!6m8!1m7!1swlzhWkEq5EWD8ES_O-mzFg!2m2!1d25.03421639584302!2d121.6095466459581!3f117.3107368946585!4f21.23487000848263!5f0.7820865974627469" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>'
    },
    {
        title: '主題五 影片',
        summary: '第五個節目 - 停留8秒。',
        type: 'video',
        image: 'http://www.cust.edu.tw/www/about/video/2017.mp4',
        duration: 8000,
        order: 5,
        content: null
    }
];

console.log('Seeding Carousel...');
const insertCarousel = db.prepare(`
  INSERT INTO carousel_items (title, summary, type, image, duration, "order", content)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const insertCarouselMany = db.transaction((items) => {
    for (const item of items) {
        const info = insertCarousel.run(item.title, item.summary, item.type, item.image, item.duration, item.order, item.content);
        console.log(`Inserted carousel item: ${item.title}, ID: ${info.lastInsertRowid}`);
    }
});

insertCarouselMany(items);

// Seed Admin User
console.log('Seeding Users...');
const adminPassword = hash.hashSync('admin', 10);
const insertUser = db.prepare(`
  INSERT INTO users (username, password, name, role)
  VALUES (?, ?, ?, ?)
`);

try {
    insertUser.run('admin', adminPassword, 'Super Admin', 'admin');
    console.log('Inserted admin user: admin / admin');
} catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        console.log('Admin user already exists.');
        // Optional: Update password if needed, or just skip
    } else {
        throw error;
    }
}

console.log('Database seeding completed.');
