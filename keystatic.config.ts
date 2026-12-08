import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: {
    kind: 'local',
  },
  collections: {
    news: collection({
      label: 'Campus News',
      slugField: 'title',
      path: 'src/content/news/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.date({ label: 'Date' }),
        image: fields.image({
          label: 'Cover Image',
          directory: 'public/images/news',
          publicPath: '/images/news/',
        }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        content: fields.markdoc({ label: 'Content' }),
      },
      carousel: collection({
        label: '轮播图',
        slugField: 'title',
        path: 'src/content/carousel/*',
        format: { contentField: 'summary' },
        schema: {
          title: fields.slug({ name: { label: '标题' } }),
          image: fields.image({
            label: '图片',
            directory: 'public/images/carousel',
            publicPath: '/images/carousel/'
          }),
          link: fields.url({ label: '链接' }),
          summary: fields.text({ label: '摘要', multiline: true }),
          duration: fields.integer({ label: '时长（毫秒）', defaultValue: 5000 }),
          order: fields.integer({ label: '顺序', defaultValue: 0 })
        }
      })
    }),
  },
});
