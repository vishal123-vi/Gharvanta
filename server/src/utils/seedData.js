import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { pathToFileURL } from 'url';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';

const CATEGORIES = [
  {
    name: 'Achar',
    nameHi: 'अचार',
    slug: 'achar',
    description: 'Dadi-Nani ke haath ka shuddh sarson tel aur desi masalon wala achar.',
    displayOrder: 1,
  },
  {
    name: 'Papad',
    nameHi: 'पापड़',
    slug: 'papad',
    description: 'Dhoop me sukhaye hue kurkure moong, urad, aalu aur sabudana papad.',
    displayOrder: 2,
  },
  {
    name: 'Masale',
    nameHi: 'मसाले',
    slug: 'masale',
    description: 'Chakki aur okhli me kute hue taaze shuddh ghar ke masale.',
    displayOrder: 3,
  },
  {
    name: 'Mithai',
    nameHi: 'मिठाई',
    slug: 'mithai',
    description: 'Desi ghee aur khoye se bani taazi ghar ki mithai aur laddu.',
    displayOrder: 4,
  },
];

/**
 * Populate categories, sample homemade products, and default admin account.
 */
export async function seedSampleData() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Sample data seeding is disabled in production.');
  }

  console.log('Seeding categories...');
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, cat, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
    categoryMap[cat.slug] = doc._id;
  }

  const products = [
    {
      name: 'Kachche Aam ka Desi Achar',
      nameHi: 'कच्चे आम का देसी अचार',
      slug: 'kachche-aam-ka-desi-achar',
      category: categoryMap.achar,
      description:
        'Gaon ke bagiche ke taza kachche aam, kachchi ghani sarson ka tel aur ghar ke bhune masalon se bana chatpata achar.',
      ingredients: ['Kachcha Aam', 'Sarson Tel', 'Saunf', 'Methi', 'Kalonji', 'Haldi', 'Sendha Namak'],
      shelfLife: '12 Months',
      isFeatured: true,
      variants: [
        { label: '250g', weightGrams: 250, price: 110, mrp: 135, stock: 35 },
        { label: '500g', weightGrams: 500, price: 205, mrp: 250, stock: 28 },
        { label: '1kg', weightGrams: 1000, price: 380, mrp: 460, stock: 16 },
      ],
    },
    {
      name: 'Banarasi Lal Mirch Bharwa Achar',
      nameHi: 'बनारसी लाल मिर्च भरवा अचार',
      slug: 'banarasi-lal-mirch-bharwa-achar',
      category: categoryMap.achar,
      description:
        'Moti lal mirch me amchoor, rai aur saunf ka bharwa masala bharkar dhoop me pakaya gaya khas achar.',
      ingredients: ['Moti Lal Mirch', 'Amchoor', 'Rai', 'Saunf', 'Sarson Tel', 'Hing'],
      shelfLife: '12 Months',
      isFeatured: true,
      variants: [
        { label: '250g', weightGrams: 250, price: 125, mrp: 150, stock: 24 },
        { label: '500g', weightGrams: 500, price: 230, mrp: 280, stock: 18 },
      ],
    },
    {
      name: 'Moong Urad Masala Papad',
      nameHi: 'मूंग उड़द मसाला पापड़',
      slug: 'moong-urad-masala-papad',
      category: categoryMap.papad,
      description:
        'Hath se bele hue aur dhoop me sukhaye gaye kali mirch aur jeera wale kurkure papad.',
      ingredients: ['Urad Dal', 'Moong Dal', 'Kali Mirch', 'Jeera', 'Hing', 'Sajji Khar'],
      shelfLife: '9 Months',
      isFeatured: true,
      variants: [
        { label: '250g', weightGrams: 250, price: 85, mrp: 105, stock: 45 },
        { label: '500g', weightGrams: 500, price: 160, mrp: 195, stock: 30 },
        { label: '1kg', weightGrams: 1000, price: 305, mrp: 370, stock: 15 },
      ],
    },
    {
      name: 'Desi Aalu & Sabudana Papad',
      nameHi: 'देसी आलू और साबूदाना पापड़',
      slug: 'desi-aalu-sabudana-papad',
      category: categoryMap.papad,
      description:
        'Vrat aur rozana khane ke liye sendha namak aur jeera ke saath bane halke aur kurkure aalu-sabudana papad.',
      ingredients: ['Desi Aalu', 'Sabudana', 'Sendha Namak', 'Jeera'],
      shelfLife: '8 Months',
      isFeatured: false,
      variants: [
        { label: '250g', weightGrams: 250, price: 95, mrp: 120, stock: 32 },
        { label: '500g', weightGrams: 500, price: 180, mrp: 220, stock: 22 },
      ],
    },
    {
      name: 'Shahi Ghar Ka Garam Masala',
      nameHi: 'शाही घर का गरम मसाला',
      slug: 'shahi-ghar-ka-garam-masala',
      category: categoryMap.masale,
      description:
        'Dheemi aanch par bhune khade masalon ko chakki me peeskar banaya gaya khushbudar garam masala.',
      ingredients: ['Badi Elaichi', 'Dalchini', 'Laung', 'Kali Mirch', 'Jaiphal', 'Tejpatta', 'Shahi Jeera'],
      shelfLife: '12 Months',
      isFeatured: true,
      variants: [
        { label: '100g', weightGrams: 100, price: 95, mrp: 115, stock: 50 },
        { label: '250g', weightGrams: 250, price: 220, mrp: 265, stock: 34 },
        { label: '500g', weightGrams: 500, price: 420, mrp: 500, stock: 18 },
      ],
    },
    {
      name: 'Desi Haldi & Dhaniya Powder Combo',
      nameHi: 'देसी हल्दी और धनिया पाउडर',
      slug: 'desi-haldi-dhaniya-powder',
      category: categoryMap.masale,
      description:
        'Khet ki shuddh gaanth wali haldi aur khushbudar dhaniya beej se bina milawat ke pisa gaya masala.',
      ingredients: ['Desi Haldi Gaanth', 'Sabut Dhaniya'],
      shelfLife: '12 Months',
      isFeatured: false,
      variants: [
        { label: '250g', weightGrams: 250, price: 90, mrp: 110, stock: 40 },
        { label: '500g', weightGrams: 500, price: 170, mrp: 210, stock: 25 },
      ],
    },
    {
      name: 'Desi Ghee Besan Laddu',
      nameHi: 'देसी घी बेसन लड्डू',
      slug: 'desi-ghee-besan-laddu',
      category: categoryMap.mithai,
      description:
        'Mote dane wale chane ke besan ko shuddh desi ghee me bhoonkar, kaju-badam aur elaichi ke saath bana laddu.',
      ingredients: ['Mota Besan', 'Shuddh Desi Ghee', 'Boora Cheeni', 'Kaju', 'Badam', 'Hari Elaichi'],
      shelfLife: '20 Days',
      isFeatured: true,
      variants: [
        { label: '250g', weightGrams: 250, price: 175, mrp: 210, stock: 26 },
        { label: '500g', weightGrams: 500, price: 335, mrp: 395, stock: 20 },
        { label: '1kg', weightGrams: 1000, price: 650, mrp: 760, stock: 12 },
      ],
    },
    {
      name: 'Gud Til & Dryfruit Gond Laddu',
      nameHi: 'गुड़ तिल और गोंद लड्डू',
      slug: 'gud-til-gond-laddu',
      category: categoryMap.mithai,
      description:
        'Bina cheeni ke desi gud, safed til, desi ghee aur bhune gond se bane sehatmand ghar ke laddu.',
      ingredients: ['Desi Gud', 'Gond', 'Desi Ghee', 'Safed Til', 'Badam', 'Sonth'],
      shelfLife: '25 Days',
      isFeatured: false,
      variants: [
        { label: '250g', weightGrams: 250, price: 190, mrp: 230, stock: 20 },
        { label: '500g', weightGrams: 500, price: 365, mrp: 440, stock: 15 },
      ],
    },
  ];

  console.log('Seeding default accounts (admin, seller, rider)...');
  const adminPhone = '9999999999';
  if (!(await User.findOne({ phone: adminPhone }))) {
    await User.create({
      name: 'Gharvanta Admin',
      phone: adminPhone,
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
    });
    console.log('Admin created -> Phone: 9999999999 | Password: admin123');
  }

  let sellerUser = await User.findOne({ phone: '8888888888' });
  if (!sellerUser) {
    sellerUser = await User.create({
      name: 'Annapurna Devi',
      phone: '8888888888',
      email: 'seller@gharwanta.in',
      passwordHash: await bcrypt.hash('seller123', 10),
      role: 'seller',
      shopName: 'Maa Annapurna Rasoi',
      shopCity: 'Varanasi',
      acceptedTermsAt: new Date(),
    });
    console.log('Demo Seller created -> Phone: 8888888888 | Password: seller123');
  }

  if (!(await User.findOne({ phone: '7777777777' }))) {
    await User.create({
      name: 'Raju Rider',
      phone: '7777777777',
      email: 'rider@gharwanta.in',
      passwordHash: await bcrypt.hash('rider123', 10),
      role: 'delivery',
      vehicleType: 'Bike',
      acceptedTermsAt: new Date(),
    });
    console.log('Demo Rider created -> Phone: 7777777777 | Password: rider123');
  }

  console.log('Seeding products...');
  for (const prod of products) {
    await Product.findOneAndUpdate(
      { slug: prod.slug },
      { ...prod, seller: sellerUser._id, sellerName: sellerUser.shopName },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );
  }

  console.log('Seeding complete!');
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  connectDB()
    .then(() => seedSampleData())
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error('Seed error:', err.message);
      process.exit(1);
    });
}
