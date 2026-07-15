require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

const categoriesData = [
  { name: 'Programming', description: 'Books about software development, coding languages, and patterns.' },
  { name: 'Fiction', description: 'Novels, literature, stories, and imaginary narratives.' },
  { name: 'Science', description: 'Physics, biology, space, earth science, and nature discoveries.' },
  { name: 'History', description: 'Ancient history, world wars, cultural heritage, and biographies of eras.' },
  { name: 'Business', description: 'Marketing, startups, investing, entrepreneurship, and economics.' },
  { name: 'Technology', description: 'Gadgets, artificial intelligence, future tech, cybersecurity, and hardware.' },
  { name: 'Self Help', description: 'Personal development, habits, mindfulness, and success strategies.' },
  { name: 'Biography', description: 'Life stories of influential historical and modern figures.' },
  { name: 'Poetry', description: 'Expressive verses, lyrical stanzas, and prose collections.' },
  { name: 'Philosophy', description: 'Critique of thought, logic, existence, morality, and consciousness.' },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore');
    console.log('Seed: Connected to Database...');

    // Clear existing collections
    await User.deleteMany({});
    await Book.deleteMany({});
    await Category.deleteMany({});
    await Review.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    await Wishlist.deleteMany({});
    console.log('Seed: Cleared all collections.');

    // 1. Seed Categories
    const insertedCategories = await Category.insertMany(categoriesData);
    console.log(`Seed: Inserted ${insertedCategories.length} categories.`);

    const catMap = {};
    insertedCategories.forEach(cat => {
      catMap[cat.name] = cat._id;
    });

    // 2. Seed Users
    const usersData = [];
    // Admin
    usersData.push({
      name: 'Admin Manager',
      email: 'admin@bookstore.com',
      password: 'admin123', // Will be hashed via pre-save hook
      role: 'admin',
    });
    // Customers (19 customers)
    for (let i = 1; i <= 19; i++) {
      usersData.push({
        name: `Customer User ${i}`,
        email: `customer${i}@bookstore.com`,
        password: 'customer123',
        role: 'customer',
      });
    }

    // We must insert users one by one or loop, since we want Mongoose pre-save password-hashing hook to run!
    const insertedUsers = [];
    for (const u of usersData) {
      const createdUser = await User.create(u);
      insertedUsers.push(createdUser);
    }
    console.log(`Seed: Inserted ${insertedUsers.length} users (1 admin, 19 customers).`);

    const customers = insertedUsers.filter(u => u.role === 'customer');

    // 3. Seed 50 Books
    const booksData = [
      // Programming
      {
        title: 'JavaScript: The Definitive Guide',
        author: 'David Flanagan',
        isbn: '978-1491952023',
        category: catMap['Programming'],
        publisher: "O'Reilly Media",
        description: 'JavaScript is the programming language of the web and is used by more software developers than any other programming language. For nearly 25 years this best-seller has been the go-to guide for JavaScript programmers.',
        language: 'English',
        pages: 706,
        publicationDate: new Date('2020-05-14'),
        price: 49.99,
        discountPrice: 42.50,
        stockQuantity: 15,
        coverImage: '/uploads/def-js.png',
      },
      {
        title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin',
        isbn: '978-0132350884',
        category: catMap['Programming'],
        publisher: 'Prentice Hall',
        description: 'Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code.',
        language: 'English',
        pages: 464,
        publicationDate: new Date('2008-08-11'),
        price: 44.99,
        discountPrice: 38.99,
        stockQuantity: 12,
        coverImage: '/uploads/def-clean.png',
      },
      {
        title: 'Eloquent JavaScript',
        author: 'Marijn Haverbeke',
        isbn: '978-1593279509',
        category: catMap['Programming'],
        publisher: 'No Starch Press',
        description: 'A modern introduction to programming, JavaScript, and browsers. Covers asynchronous programming, node, and drawing on canvas.',
        language: 'English',
        pages: 472,
        publicationDate: new Date('2018-12-04'),
        price: 39.95,
        discountPrice: 0,
        stockQuantity: 20,
        coverImage: '/uploads/def-eloquent.png',
      },
      {
        title: 'Designing Data-Intensive Applications',
        author: 'Martin Kleppmann',
        isbn: '978-1449373320',
        category: catMap['Programming'],
        publisher: "O'Reilly Media",
        description: 'Want to know how the best software engines work? Discover the key concepts of database systems, data modeling, consensus, and scale.',
        language: 'English',
        pages: 616,
        publicationDate: new Date('2017-03-16'),
        price: 59.99,
        discountPrice: 49.99,
        stockQuantity: 8,
        coverImage: '/uploads/def-ddia.png',
      },
      {
        title: 'You Don\'t Know JS Yet',
        author: 'Kyle Simpson',
        isbn: '978-1933988741',
        category: catMap['Programming'],
        publisher: 'Getify Solutions',
        description: 'Get deep into closures, scope, compiler theories, and JavaScript internals.',
        language: 'English',
        pages: 250,
        publicationDate: new Date('2020-01-28'),
        price: 24.99,
        discountPrice: 0,
        stockQuantity: 30,
        coverImage: '/uploads/def-ydkjs.png',
      },

      // Fiction
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        isbn: '978-0446310789',
        category: catMap['Fiction'],
        publisher: 'Grand Central Publishing',
        description: 'The memorable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.',
        language: 'English',
        pages: 281,
        publicationDate: new Date('1988-10-11'),
        price: 10.99,
        discountPrice: 8.99,
        stockQuantity: 40,
        coverImage: '/uploads/def-mockingbird.png',
      },
      {
        title: '1984',
        author: 'George Orwell',
        isbn: '978-0451524935',
        category: catMap['Fiction'],
        publisher: 'Signet Classic',
        description: 'Written more than 70 years ago, 1984 was George Orwell’s chilling prophecy about the future. And that future has come.',
        language: 'English',
        pages: 328,
        publicationDate: new Date('1950-07-01'),
        price: 9.99,
        discountPrice: 0,
        stockQuantity: 50,
        coverImage: '/uploads/def-1984.png',
      },
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '978-0743273565',
        category: catMap['Fiction'],
        publisher: 'Scribner',
        description: 'The Great Gatsby, F. Scott Fitzgerald’s third book, stands as the supreme achievement of his career.',
        language: 'English',
        pages: 180,
        publicationDate: new Date('2004-09-30'),
        price: 15.00,
        discountPrice: 12.00,
        stockQuantity: 35,
        coverImage: '/uploads/def-gatsby.png',
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        isbn: '978-0345339683',
        category: catMap['Fiction'],
        publisher: 'Del Rey',
        description: 'Bilbo Baggins is a hobbit who enjoys a comfortable, unambitious life, rarely traveling any farther than his pantry.',
        language: 'English',
        pages: 310,
        publicationDate: new Date('1986-08-12'),
        price: 14.99,
        discountPrice: 0,
        stockQuantity: 25,
        coverImage: '/uploads/def-hobbit.png',
      },
      {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        isbn: '978-0316769174',
        category: catMap['Fiction'],
        publisher: 'Little, Brown and Company',
        description: 'The hero-narrator of The Catcher in the Rye is an ancient child of sixteen, a native New Yorker named Holden Caulfield.',
        language: 'English',
        pages: 224,
        publicationDate: new Date('2001-01-30'),
        price: 12.99,
        discountPrice: 10.50,
        stockQuantity: 22,
        coverImage: '/uploads/def-catcher.png',
      },

      // Science
      {
        title: 'A Brief History of Time',
        author: 'Stephen Hawking',
        isbn: '978-0553380163',
        category: catMap['Science'],
        publisher: 'Bantam Books',
        description: 'A landmark volume in science writing by one of the great minds of our time, Stephen Hawking’s book explores the secrets of space and time.',
        language: 'English',
        pages: 212,
        publicationDate: new Date('1998-09-01'),
        price: 18.00,
        discountPrice: 14.99,
        stockQuantity: 18,
        coverImage: '/uploads/def-briefhistory.png',
      },
      {
        title: 'Cosmos',
        author: 'Carl Sagan',
        isbn: '978-0345539434',
        category: catMap['Science'],
        publisher: 'Ballantine Books',
        description: 'Cosmos has 13 heavily illustrated chapters, corresponding to the 13 episodes of the Cosmos television series.',
        language: 'English',
        pages: 432,
        publicationDate: new Date('2013-05-14'),
        price: 21.00,
        discountPrice: 17.50,
        stockQuantity: 14,
        coverImage: '/uploads/def-cosmos.png',
      },
      {
        title: 'The Selfish Gene',
        author: 'Richard Dawkins',
        isbn: '978-0198788607',
        category: catMap['Science'],
        publisher: 'Oxford University Press',
        description: 'Inheritance and genetic views on evolutionary processes, survival mechanisms, and biological development.',
        language: 'English',
        pages: 360,
        publicationDate: new Date('2016-08-01'),
        price: 19.99,
        discountPrice: 0,
        stockQuantity: 10,
        coverImage: '/uploads/def-selfishgene.png',
      },
      {
        title: 'Astrophysics for People in a Hurry',
        author: 'Neil deGrasse Tyson',
        isbn: '978-0393609394',
        category: catMap['Science'],
        publisher: 'W. W. Norton & Company',
        description: 'What is the nature of space and time? How do we fit within the universe? How does the universe fit within us?',
        language: 'English',
        pages: 224,
        publicationDate: new Date('2017-05-02'),
        price: 18.95,
        discountPrice: 15.15,
        stockQuantity: 3, // Low stock on purpose
        coverImage: '/uploads/def-astrophysics.png',
      },
      {
        title: 'The Elegant Universe',
        author: 'Brian Greene',
        isbn: '978-0393338102',
        category: catMap['Science'],
        publisher: 'W. W. Norton & Company',
        description: 'Brian Greene recounts the story of string theory and how it reveals the super-microscopic dimensions of the universe.',
        language: 'English',
        pages: 448,
        publicationDate: new Date('2010-10-11'),
        price: 16.95,
        discountPrice: 0,
        stockQuantity: 12,
        coverImage: '/uploads/def-elegant.png',
      },

      // History
      {
        title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari',
        isbn: '978-0062316097',
        category: catMap['History'],
        publisher: 'Harper',
        description: 'From a renowned historian comes a groundbreaking narrative of humanity’s creation and evolution.',
        language: 'English',
        pages: 512,
        publicationDate: new Date('2015-02-10'),
        price: 35.00,
        discountPrice: 24.99,
        stockQuantity: 30,
        coverImage: '/uploads/def-sapiens.png',
      },
      {
        title: 'Guns, Germs, and Steel',
        author: 'Jared Diamond',
        isbn: '978-0393354324',
        category: catMap['History'],
        publisher: 'W. W. Norton & Company',
        description: 'Winner of the Pulitzer Prize, Guns, Germs, and Steel is a brilliant work answering why some civilizations developed faster than others.',
        language: 'English',
        pages: 528,
        publicationDate: new Date('2017-03-07'),
        price: 18.95,
        discountPrice: 0,
        stockQuantity: 4, // Low stock on purpose
        coverImage: '/uploads/def-gunsgerms.png',
      },
      {
        title: 'The Silk Roads: A New History of the World',
        author: 'Peter Frankopan',
        isbn: '978-1101912379',
        category: catMap['History'],
        publisher: 'Vintage',
        description: 'An international bestseller and a major reassessment of world history in light of the central trade pathways of the East.',
        language: 'English',
        pages: 656,
        publicationDate: new Date('2017-03-07'),
        price: 20.00,
        discountPrice: 16.00,
        stockQuantity: 16,
        coverImage: '/uploads/def-silkroads.png',
      },
      {
        title: 'A People\'s History of the United States',
        author: 'Howard Zinn',
        isbn: '978-0062397348',
        category: catMap['History'],
        publisher: 'Harper Perennial Modern Classics',
        description: 'Zinn details historical milestones from the perspective of America’s working class, women, African Americans, and Native Americans.',
        language: 'English',
        pages: 784,
        publicationDate: new Date('2015-11-17'),
        price: 22.99,
        discountPrice: 19.50,
        stockQuantity: 15,
        coverImage: '/uploads/def-peopleshistory.png',
      },
      {
        title: 'The Rise and Fall of the Third Reich',
        author: 'William L. Shirer',
        isbn: '978-1451651683',
        category: catMap['History'],
        publisher: 'Simon & Schuster',
        description: 'A classic history of Nazi Germany, recording the rise of Hitler and the horrors of WWII.',
        language: 'English',
        pages: 1280,
        publicationDate: new Date('2011-10-11'),
        price: 30.00,
        discountPrice: 0,
        stockQuantity: 8,
        coverImage: '/uploads/def-thirdreich.png',
      },

      // Business
      {
        title: 'The Lean Startup',
        author: 'Eric Ries',
        isbn: '978-0307887894',
        category: catMap['Business'],
        publisher: 'Crown Business',
        description: 'Most startups fail. But many of those failures are preventable. The Lean Startup is a new approach being adopted across the globe.',
        language: 'English',
        pages: 336,
        publicationDate: new Date('2011-09-13'),
        price: 30.00,
        discountPrice: 21.00,
        stockQuantity: 28,
        coverImage: '/uploads/def-leanstartup.png',
      },
      {
        title: 'Thinking, Fast and Slow',
        author: 'Daniel Kahneman',
        isbn: '978-0374533556',
        category: catMap['Business'],
        publisher: 'Farrar, Straus and Giroux',
        description: 'Kahneman explains the two systems that drive the way we think—System 1 (fast/emotional) and System 2 (slow/logical).',
        language: 'English',
        pages: 499,
        publicationDate: new Date('2013-04-02'),
        price: 18.00,
        discountPrice: 14.20,
        stockQuantity: 20,
        coverImage: '/uploads/def-thinkingfast.png',
      },
      {
        title: 'Good to Great',
        author: 'Jim Collins',
        isbn: '978-0066620992',
        category: catMap['Business'],
        publisher: 'HarperBusiness',
        description: ' Collins and his research team identified a group of elite companies that made the leap to great results and sustained them.',
        language: 'English',
        pages: 320,
        publicationDate: new Date('2001-10-16'),
        price: 32.50,
        discountPrice: 26.00,
        stockQuantity: 18,
        coverImage: '/uploads/def-goodtogreat.png',
      },
      {
        title: 'Rich Dad Poor Dad',
        author: 'Robert T. Kiyosaki',
        isbn: '978-1612680194',
        category: catMap['Business'],
        publisher: 'Plata Publishing',
        description: 'It explodes the myth that you need to earn a high income to be rich and explains the difference between working for money and having your money work for you.',
        language: 'English',
        pages: 336,
        publicationDate: new Date('2017-04-11'),
        price: 14.95,
        discountPrice: 11.95,
        stockQuantity: 45,
        coverImage: '/uploads/def-richdad.png',
      },
      {
        title: 'The Intelligent Investor',
        author: 'Benjamin Graham',
        isbn: '978-0060555665',
        category: catMap['Business'],
        publisher: 'Harper Business',
        description: 'The greatest investment advisor of the twentieth century, Benjamin Graham, taught and inspired people worldwide.',
        language: 'English',
        pages: 640,
        publicationDate: new Date('2006-02-21'),
        price: 24.99,
        discountPrice: 0,
        stockQuantity: 10,
        coverImage: '/uploads/def-intelligentinvestor.png',
      },

      // Technology
      {
        title: 'Life 3.0: Being Human in the Age of Artificial Intelligence',
        author: 'Max Tegmark',
        isbn: '978-1101946596',
        category: catMap['Technology'],
        publisher: 'Knopf',
        description: 'How will Artificial Intelligence affect crime, war, justice, jobs, society and our very sense of being human?',
        language: 'English',
        pages: 384,
        publicationDate: new Date('2017-08-29'),
        price: 28.00,
        discountPrice: 22.40,
        stockQuantity: 14,
        coverImage: '/uploads/def-life3.png',
      },
      {
        title: 'The Innovators',
        author: 'Walter Isaacson',
        isbn: '978-1476708706',
        category: catMap['Technology'],
        publisher: 'Simon & Schuster',
        description: 'The story of the hackers, founders, and programmers who created the computer and the Internet.',
        language: 'English',
        pages: 544,
        publicationDate: new Date('2015-10-06'),
        price: 21.00,
        discountPrice: 17.80,
        stockQuantity: 11,
        coverImage: '/uploads/def-innovators.png',
      },
      {
        title: 'Zero to One',
        author: 'Peter Thiel',
        isbn: '978-0804139298',
        category: catMap['Technology'],
        publisher: 'Crown Currency',
        description: 'Notes on Startups, or How to Build the Future. Learn from the co-founder of PayPal and early investor in Facebook.',
        language: 'English',
        pages: 224,
        publicationDate: new Date('2014-09-16'),
        price: 27.00,
        discountPrice: 19.99,
        stockQuantity: 25,
        coverImage: '/uploads/def-zerotoone.png',
      },
      {
        title: 'The Phoenix Project',
        author: 'Gene Kim',
        isbn: '978-0988262591',
        category: catMap['Technology'],
        publisher: 'IT Revolution Press',
        description: 'A novel about IT, DevOps, and helping your business win. Highly recommended for engineering managers.',
        language: 'English',
        pages: 345,
        publicationDate: new Date('2013-01-10'),
        price: 19.95,
        discountPrice: 0,
        stockQuantity: 15,
        coverImage: '/uploads/def-phoenix.png',
      },
      {
        title: 'Superintelligence: Paths, Dangers, Strategies',
        author: 'Nick Bostrom',
        isbn: '978-0199678112',
        category: catMap['Technology'],
        publisher: 'Oxford University Press',
        description: 'Bostrom asks: what happens when machines surpass human intelligence? Will they help us or destroy us?',
        language: 'English',
        pages: 352,
        publicationDate: new Date('2014-07-03'),
        price: 29.95,
        discountPrice: 24.50,
        stockQuantity: 8,
        coverImage: '/uploads/def-superintelligence.png',
      },

      // Self Help
      {
        title: 'Atomic Habits',
        author: 'James Clear',
        isbn: '978-0735211292',
        category: catMap['Self Help'],
        publisher: 'Avery',
        description: 'No matter your goals, Atomic Habits offers a proven framework for improving--every day. James Clear is one of the world\'s leading experts on habit formation.',
        language: 'English',
        pages: 320,
        publicationDate: new Date('2018-10-16'),
        price: 27.00,
        discountPrice: 16.20,
        stockQuantity: 60,
        coverImage: '/uploads/def-atomichabits.png',
      },
      {
        title: 'The Power of Habit',
        author: 'Charles Duhigg',
        isbn: '978-0812981605',
        category: catMap['Self Help'],
        publisher: 'Random House Trade Paperbacks',
        description: 'Charles Duhigg brings to life a whole new understanding of human nature and its potential for transformation.',
        language: 'English',
        pages: 416,
        publicationDate: new Date('2014-01-07'),
        price: 18.00,
        discountPrice: 0,
        stockQuantity: 20,
        coverImage: '/uploads/def-powerofhabit.png',
      },
      {
        title: 'How to Win Friends and Influence People',
        author: 'Dale Carnegie',
        isbn: '978-0671723651',
        category: catMap['Self Help'],
        publisher: 'Pocket Books',
        description: 'Dale Carnegie’s rock-solid, time-tested advice has carried countless people up the ladder of success in their business and personal lives.',
        language: 'English',
        pages: 291,
        publicationDate: new Date('1998-10-01'),
        price: 17.00,
        discountPrice: 13.60,
        stockQuantity: 30,
        coverImage: '/uploads/def-winfriends.png',
      },
      {
        title: 'The Subtle Art of Not Giving a F*ck',
        author: 'Mark Manson',
        isbn: '978-0062457714',
        category: catMap['Self Help'],
        publisher: 'HarperOne',
        description: 'In this generation-defining self-help guide, a superstar blogger cuts through the crap to show us how to stop trying to be "positive" all the time.',
        language: 'English',
        pages: 224,
        publicationDate: new Date('2016-09-13'),
        price: 26.99,
        discountPrice: 16.19,
        stockQuantity: 35,
        coverImage: '/uploads/def-subtleart.png',
      },
      {
        title: 'Man\'s Search for Meaning',
        author: 'Viktor E. Frankl',
        isbn: '978-0807014295',
        category: catMap['Self Help'],
        publisher: 'Beacon Press',
        description: 'Psychiatrist Viktor Frankl\'s memoir of life in Nazi death camps has gripped millions of readers.',
        language: 'English',
        pages: 165,
        publicationDate: new Date('2006-06-01'),
        price: 15.00,
        discountPrice: 12.00,
        stockQuantity: 18,
        coverImage: '/uploads/def-searchmeaning.png',
      },

      // Biography
      {
        title: 'Steve Jobs',
        author: 'Walter Isaacson',
        isbn: '978-1451648539',
        category: catMap['Biography'],
        publisher: 'Simon & Schuster',
        description: 'Based on more than forty interviews with Jobs conducted over two years—as well as interviews with more than a hundred family members, friends, adversaries, competitors, and colleagues.',
        language: 'English',
        pages: 656,
        publicationDate: new Date('2011-10-24'),
        price: 35.00,
        discountPrice: 24.50,
        stockQuantity: 12,
        coverImage: '/uploads/def-stevejobs.png',
      },
      {
        title: 'Elon Musk: Tesla, SpaceX, and the Quest for a Fantastic Future',
        author: 'Ashlee Vance',
        isbn: '978-0062301253',
        category: catMap['Biography'],
        publisher: 'Ecco',
        description: 'An investigative look into the extraordinary life of the tech industry’s most audacious entrepreneur.',
        language: 'English',
        pages: 400,
        publicationDate: new Date('2015-05-19'),
        price: 29.99,
        discountPrice: 19.99,
        stockQuantity: 2, // Low stock on purpose
        coverImage: '/uploads/def-elonmusk.png',
      },
      {
        title: 'Becoming',
        author: 'Michelle Obama',
        isbn: '978-1524763138',
        category: catMap['Biography'],
        publisher: 'Crown',
        description: 'An intimate, powerful, and inspiring memoir by the former First Lady of the United States.',
        language: 'English',
        pages: 448,
        publicationDate: new Date('2018-11-13'),
        price: 32.50,
        discountPrice: 0,
        stockQuantity: 14,
        coverImage: '/uploads/def-becoming.png',
      },
      {
        title: 'Alexander Hamilton',
        author: 'Ron Chernow',
        isbn: '978-0143034759',
        category: catMap['Biography'],
        publisher: 'Penguin Books',
        description: 'The biography that inspired the hit Broadway musical Hamilton, capturing the life of the founding father.',
        language: 'English',
        pages: 832,
        publicationDate: new Date('2005-04-12'),
        price: 20.00,
        discountPrice: 16.00,
        stockQuantity: 8,
        coverImage: '/uploads/def-hamilton.png',
      },
      {
        title: 'The Diary of a Young Girl',
        author: 'Anne Frank',
        isbn: '978-0553296983',
        category: catMap['Biography'],
        publisher: 'Bantam',
        description: 'Discovered in the attic in which she spent her last years, Anne Frank’s remarkable diary has since become a world classic.',
        language: 'English',
        pages: 283,
        publicationDate: new Date('1993-06-01'),
        price: 7.99,
        discountPrice: 0,
        stockQuantity: 40,
        coverImage: '/uploads/def-annefrank.png',
      },

      // Poetry
      {
        title: 'The Sun and Her Flowers',
        author: 'Rupi Kaur',
        isbn: '978-1449486792',
        category: catMap['Poetry'],
        publisher: 'Andrews McMeel Publishing',
        description: 'A vibrant and transcendent journey about growth and healing. Ancestry and honoring one\'s roots.',
        language: 'English',
        pages: 256,
        publicationDate: new Date('2017-10-03'),
        price: 16.99,
        discountPrice: 12.50,
        stockQuantity: 25,
        coverImage: '/uploads/def-sunflowers.png',
      },
      {
        title: 'Milk and Honey',
        author: 'Rupi Kaur',
        isbn: '978-1449474257',
        category: catMap['Poetry'],
        publisher: 'Andrews McMeel Publishing',
        description: 'Milk and honey is a collection of poetry and prose about survival. About the experience of violence, abuse, love, loss, and femininity.',
        language: 'English',
        pages: 208,
        publicationDate: new Date('2015-10-06'),
        price: 14.99,
        discountPrice: 0,
        stockQuantity: 18,
        coverImage: '/uploads/def-milkhoney.png',
      },
      {
        title: 'The Selected Poems of Emily Dickinson',
        author: 'Emily Dickinson',
        isbn: '978-1593081270',
        category: catMap['Poetry'],
        publisher: 'Barnes & Noble Classics',
        description: 'A beautiful collection of Emily Dickinson\'s poetry, full of insight, beauty, and emotional depth.',
        language: 'English',
        pages: 352,
        publicationDate: new Date('2004-06-01'),
        price: 9.95,
        discountPrice: 7.95,
        stockQuantity: 15,
        coverImage: '/uploads/def-dickinson.png',
      },
      {
        title: 'Devotions: The Selected Poems of Mary Oliver',
        author: 'Mary Oliver',
        isbn: '978-0399563249',
        category: catMap['Poetry'],
        publisher: 'Penguin Press',
        description: 'A collection of more than two hundred poems carefully selected by Mary Oliver from her outstanding career.',
        language: 'English',
        pages: 480,
        publicationDate: new Date('2017-10-17'),
        price: 30.00,
        discountPrice: 24.00,
        stockQuantity: 10,
        coverImage: '/uploads/def-devotions.png',
      },
      {
        title: 'Selected Poetry of William Wordsworth',
        author: 'William Wordsworth',
        isbn: '978-0679783503',
        category: catMap['Poetry'],
        publisher: 'Modern Library',
        description: 'Wordsworth\'s classic poems exploring the relationship between humanity and the natural environment.',
        language: 'English',
        pages: 720,
        publicationDate: new Date('2002-05-14'),
        price: 17.00,
        discountPrice: 0,
        stockQuantity: 12,
        coverImage: '/uploads/def-wordsworth.png',
      },

      // Philosophy
      {
        title: 'Meditations',
        author: 'Marcus Aurelius',
        isbn: '978-0812968255',
        category: catMap['Philosophy'],
        publisher: 'Modern Library',
        description: 'Few ancient works have been as influential as the Meditations of Marcus Aurelius, philosopher and emperor.',
        language: 'English',
        pages: 256,
        publicationDate: new Date('2002-05-14'),
        price: 11.00,
        discountPrice: 8.80,
        stockQuantity: 50,
        coverImage: '/uploads/def-meditations.png',
      },
      {
        title: 'Beyond Good and Evil',
        author: 'Friedrich Nietzsche',
        isbn: '978-0140449235',
        category: catMap['Philosophy'],
        publisher: 'Penguin Classics',
        description: 'Beyond Good and Evil is one of the most scathing critiques of traditional morality and religion ever written.',
        language: 'English',
        pages: 240,
        publicationDate: new Date('2003-01-28'),
        price: 13.00,
        discountPrice: 0,
        stockQuantity: 20,
        coverImage: '/uploads/def-beyondgood.png',
      },
      {
        title: 'The Republic',
        author: 'Plato',
        isbn: '978-0140449143',
        category: catMap['Philosophy'],
        publisher: 'Penguin Classics',
        description: 'Plato\'s masterpiece of philosophical dialogue, exploring justice, the ideal state, and the allegory of the cave.',
        language: 'English',
        pages: 416,
        publicationDate: new Date('2003-04-29'),
        price: 12.00,
        discountPrice: 9.99,
        stockQuantity: 24,
        coverImage: '/uploads/def-republic.png',
      },
      {
        title: 'Letters from a Stoic',
        author: 'Seneca',
        isbn: '978-0140442106',
        category: catMap['Philosophy'],
        publisher: 'Penguin Classics',
        description: 'Stoic philosophy advising on simple living, dealing with anger, anxiety, and finding peace.',
        language: 'English',
        pages: 256,
        publicationDate: new Date('1969-09-30'),
        price: 14.00,
        discountPrice: 11.20,
        stockQuantity: 18,
        coverImage: '/uploads/def-lettersstoic.png',
      },
      {
        title: 'Critique of Pure Reason',
        author: 'Immanuel Kant',
        isbn: '978-0140447477',
        category: catMap['Philosophy'],
        publisher: 'Penguin Classics',
        description: 'Kant\'s foundational text in modern philosophy exploring limits of human knowledge and metaphysical claims.',
        language: 'English',
        pages: 784,
        publicationDate: new Date('2007-11-27'),
        price: 22.00,
        discountPrice: 0,
        stockQuantity: 5, // Low stock on purpose
        coverImage: '/uploads/def-critique.png',
      },
    ];

    const insertedBooks = await Book.insertMany(booksData);
    console.log(`Seed: Inserted ${insertedBooks.length} books.`);

    // 4. Seed Reviews (100 reviews)
    // We want at least 100 reviews. Let's make a loop.
    // For each book, we add 2 reviews, which gets us 50 * 2 = 100 reviews.
    // We can select random users from our customer list.
    const commentsGood = [
      'Absolutely loved it! Very insightful and well-written.',
      'A masterpiece in its genre. Highly recommended.',
      'Extremely useful information, explained clearly.',
      'Could not put this book down. Fantastic read!',
      'Highly educational. Worth every single penny.',
      'Changed my perspective on the topic entirely.',
      'Simple, engaging, and very practical.',
      'An excellent addition to my bookshelf.',
    ];
    const commentsMid = [
      'Pretty good book, but got a bit slow in the middle.',
      'Has some great points, though some sections felt redundant.',
      'Decent read, but I expected slightly more depth.',
      'Informative but a bit dry to read.',
    ];

    const reviewsData = [];
    insertedBooks.forEach((book, index) => {
      // Review 1 (High rating)
      const userIndex1 = (index * 2) % customers.length;
      const rating1 = 4 + (index % 2); // 4 or 5 stars
      reviewsData.push({
        user: customers[userIndex1]._id,
        book: book._id,
        rating: rating1,
        comment: commentsGood[index % commentsGood.length],
      });

      // Review 2 (Mid/High rating)
      const userIndex2 = (index * 2 + 1) % customers.length;
      const rating2 = 3 + (index % 3); // 3, 4, or 5 stars
      reviewsData.push({
        user: customers[userIndex2]._id,
        book: book._id,
        rating: rating2,
        comment: rating2 >= 4 
          ? commentsGood[(index + 3) % commentsGood.length]
          : commentsMid[index % commentsMid.length],
      });
    });

    // Make sure we have exactly at least 100 reviews
    const insertedReviews = await Review.insertMany(reviewsData);
    console.log(`Seed: Inserted ${insertedReviews.length} reviews.`);

    // Update rating & numReviews fields on books based on inserted reviews
    for (const book of insertedBooks) {
      const bookReviews = reviewsData.filter(r => r.book.toString() === book._id.toString());
      const numReviews = bookReviews.length;
      const ratingSum = bookReviews.reduce((sum, r) => sum + r.rating, 0);
      const rating = numReviews > 0 ? Number((ratingSum / numReviews).toFixed(1)) : 0;
      await Book.findByIdAndUpdate(book._id, { rating, numReviews });
    }
    console.log('Seed: Updated average ratings and review counts on books.');

    // 5. Seed 30 Orders with varied statuses and creation dates (to show charts)
    // We will distribute the orders over the last 6 months (July 2026, June, May, April, March, Feb).
    const ordersData = [];
    const orderStatuses = ['Delivered', 'Shipped', 'Confirmed', 'Pending', 'Cancelled'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio'];
    const addresses = ['123 Library Lane', '456 Page St', '789 Novel Way', '321 Fiction Blvd', '555 Author Rd'];
    const postCodes = ['10001', '90001', '60601', '77001', '85001', '19101', '78201'];

    // Generate 30 orders
    for (let i = 1; i <= 30; i++) {
      // Pick random customer
      const cust = customers[i % customers.length];
      
      // Select 1 to 3 random books
      const orderBooksCount = 1 + (i % 3);
      const orderItems = [];
      let itemsPrice = 0;

      for (let j = 0; j < orderBooksCount; j++) {
        const bookIdx = (i * 3 + j) % insertedBooks.length;
        const bookObj = insertedBooks[bookIdx];
        const qty = 1 + (j % 2); // 1 or 2 items
        const prc = bookObj.discountPrice > 0 ? bookObj.discountPrice : bookObj.price;
        
        orderItems.push({
          book: bookObj._id,
          quantity: qty,
          price: prc,
        });

        itemsPrice += prc * qty;
      }

      const shippingPrice = itemsPrice > 50 ? 0 : 5.99;
      const taxPrice = Number((itemsPrice * 0.08).toFixed(2)); // 8% tax
      const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

      // Order Status
      const statusIdx = i % orderStatuses.length;
      const orderStatus = orderStatuses[statusIdx];

      // Order Date - spread across past months
      const createdDate = new Date();
      // July is 2026-07. Subtract months: 0 to 5 months
      const monthsAgo = i % 6;
      createdDate.setMonth(createdDate.getMonth() - monthsAgo);
      // set random day of the month
      createdDate.setDate(1 + (i * 7) % 28);
      createdDate.setHours(10 + (i % 12), (i * 15) % 60, 0);

      const isPaid = orderStatus !== 'Pending' && orderStatus !== 'Cancelled';
      const paidAt = isPaid ? new Date(createdDate.getTime() + 15 * 60 * 1000) : undefined; // 15 mins later
      const deliveredAt = orderStatus === 'Delivered' ? new Date(createdDate.getTime() + 48 * 60 * 60 * 1000) : undefined; // 2 days later

      ordersData.push({
        user: cust._id,
        orderItems,
        shippingAddress: {
          address: addresses[i % addresses.length],
          city: cities[i % cities.length],
          postalCode: postCodes[i % postCodes.length],
          country: 'United States',
        },
        paymentMethod: 'Credit Card',
        paymentResult: isPaid ? {
          id: `SEEDED_PAY_${i}_${Date.now()}`,
          status: 'COMPLETED',
          update_time: paidAt.toISOString(),
        } : undefined,
        itemsPrice: Number(itemsPrice.toFixed(2)),
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid,
        paidAt,
        orderStatus,
        deliveredAt,
        createdAt: createdDate,
        updatedAt: createdDate,
      });
    }

    // Insert orders directly without validation to preserve timestamps (createdAt)
    const insertedOrders = await Order.insertMany(ordersData);
    console.log(`Seed: Inserted ${insertedOrders.length} orders across past 6 months.`);

    console.log('Seed: Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(`Seed Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
