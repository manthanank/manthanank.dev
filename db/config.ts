import { defineDb, defineTable, column, NOW } from 'astro:db';

const PageViews = defineTable({
  columns: {
    slug: column.text({ primaryKey: true }),
    count: column.number({ default: 0 }),
  }
});

const PageLikes = defineTable({
  columns: {
    slug: column.text({ primaryKey: true }),
    count: column.number({ default: 0 }),
  }
});

const Subscribers = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    email: column.text({ unique: true }),
    createdAt: column.date({ default: NOW }),
  }
});

const Guestbook = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    name: column.text(),
    email: column.text({ optional: true }),
    message: column.text(),
    createdAt: column.date({ default: NOW }),
  }
});

const Comments = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    postSlug: column.text(),
    name: column.text(),
    message: column.text(),
    createdAt: column.date({ default: NOW }),
  }
});

const AMAQuestions = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    name: column.text(),
    question: column.text(),
    answer: column.text({ optional: true }),
    answered: column.boolean({ default: false }),
    createdAt: column.date({ default: NOW }),
  }
});

export default defineDb({
  tables: {
    PageViews,
    PageLikes,
    Subscribers,
    Guestbook,
    Comments,
    AMAQuestions
  }
});

